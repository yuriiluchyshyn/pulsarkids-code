package com.pulsarkids.api.bdd;

import com.pulsarkids.api.model.account.AccountFields;
import com.pulsarkids.api.model.marketing.MarketingFields;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.env.Vars;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.core.account.auth0.Auth0;
import com.pulsarkids.api.core.account.auth0.Auth0Users;
import com.pulsarkids.api.core.billing.subscription.Allowance;
import com.pulsarkids.api.core.content.GameIndex;
import com.pulsarkids.api.core.demo.DemoTokens;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.mail.service.delivery.MailOutbox;
import com.pulsarkids.api.mail.service.engagement.EngagementService;
import com.pulsarkids.api.mail.service.letters.LockedGamesLetter;
import com.pulsarkids.api.model.Defaults;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.subscription.allowance.PlanAllowanceService;
import com.pulsarkids.api.service.demo.DemoService;
import com.pulsarkids.api.service.i18n.Messages;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.net.URI;
import java.net.URLDecoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.Signature;
import java.security.interfaces.RSAPublicKey;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;

/** The steps of docs/specs/features/email-demo-access.feature: a demo begun by the address alone, against the real API. */
public class DemoSteps {
  private static final String MAIL_SENDING = "MAIL_SENDING";
  /** A stand-in Auth0 tenant for the one-time code by email (Passwordless `email`): its key set is served here. */
  private static final String TENANT = "tenant.example.auth0.com";
  private static final String CLIENT_ID = "spa-client";
  private static final String KEY_ID = "key-1";
  private static final Base64.Encoder B64 = Base64.getUrlEncoder().withoutPadding();

  @LocalServerPort
  int port;

  @Autowired
  private com.pulsarkids.api.mail.service.subscriptions.MailSwitches switches;

  @Autowired
  private com.pulsarkids.api.data.account.ParentRepository switchParents;

  @Autowired
  JdbcTemplate db;

  @Autowired
  DemoService demos;

  @Autowired
  MailOutbox outbox;

  @Autowired
  EngagementService engagement;

  @Autowired
  LockedGamesLetter lockedGames;

  @Autowired
  Messages messages;

  @Autowired
  SettingsService siteSettings;

  @Autowired
  PlanAllowanceService allowances;
  @Autowired
  com.pulsarkids.api.service.billing.subscription.allowance.DemoTerms demoTerms;

  @Autowired
  com.pulsarkids.api.data.marketing.SettingRepository settings;

  /** The paid mode stored before a scenario switched it on; null — the scenario left it alone. */
  private Boolean paidBefore;
  /** The first switch-on of paying stored before the scenario (null — none). */
  private JsonNode paidSinceBefore;

  private LegalWorld world;
  private String sendingBefore;
  private final List<String> emails = new ArrayList<>();
  private JsonNode answer;
  private String email;
  private int parent;
  /** Whether a scenario stood up the Auth0 stand-in, and the values it covered. */
  private boolean auth0;
  /** Whether a scenario stood up the stand-in of Auth0's users (`Auth0Users`). */
  private boolean auth0Users;
  private String auth0DomainBefore;
  private String auth0ClientBefore;

  @Before("@api")
  public void begin() throws Exception {
    world = null;
    emails.clear();
    com.pulsarkids.api.support.StubLetters.clear();
  }

  /** The demo's letter as Brevo's automation is handed it (`StubLetters`): its automation's list, template, subject and words. */
  private JsonNode demoLetter() {
    List<com.pulsarkids.api.mail.service.brevo.BrevoLetters.Letter> got = com.pulsarkids.api.support.StubLetters.to(email);
    assertEquals(1, got.size(), got.toString());
    com.pulsarkids.api.mail.service.brevo.BrevoLetters.Letter one = got.get(0);
    com.fasterxml.jackson.databind.node.ObjectNode out = com.pulsarkids.api.common.json.Json.object();
    out.put("subject", one.subject());
    out.put("list", one.template().getList().getTitle());
    com.fasterxml.jackson.databind.node.ObjectNode template = out.putObject("template");
    template.put("id", one.template().getBrevoName());
    template.set("variables", com.pulsarkids.api.common.json.Json.MAPPER.valueToTree(one.variables()));
    return out;
  }

  private LegalWorld world() throws Exception {
    if (world == null) {
      world = new LegalWorld(db, port);
      sendingBefore = Env.get(MAIL_SENDING);
      Env.set(MAIL_SENDING, "on");
      demos.forgetCounts();
    }
    return world;
  }

  @After("@api")
  public void end() {
    if (world == null) return;
    for (String each : emails) db.update("DELETE FROM wk_parents WHERE email = ?", each);
    world.close();
    Env.set(MAIL_SENDING, sendingBefore);
    if (auth0Users) {
      Auth0Users.useDirectory(null, null);
      auth0Users = false;
    }
    if (auth0) {
      Env.set(Vars.VITE_AUTH0_DOMAIN, auth0DomainBefore);
      Env.set(Vars.VITE_AUTH0_CLIENT_ID, auth0ClientBefore);
      Auth0.useKeySource(null);
      auth0 = false;
    }
    demos.forgetCounts();
    if (paidBefore != null) {
      if (paidSinceBefore == null) settings.deleteById(SettingsService.PAID_SINCE_KEY);
      else siteSettings.setSetting(SettingsService.PAID_SINCE_KEY, paidSinceBefore);
      siteSettings.setPaidMode(paidBefore);
      paidBefore = null;
      paidSinceBefore = null;
    }
  }

  private JsonNode start(String address, String lang) throws Exception {
    return start(address, Map.of(Fields.EMAIL, address, Fields.LANG, lang));
  }

  private JsonNode start(String address, Map<String, Object> body) throws Exception {
    db.update("DELETE FROM wk_parents WHERE email = ?", address);
    emails.add(address);
    answer = world().send("POST", Routes.DEMO_START, body, null);
    email = address;
    if (answer.has(Fields.TOKEN)) parent = answer.at("/user/id").asInt();
    return answer;
  }

  private static String fresh() {
    return "demo-" + UUID.randomUUID() + "@example.com";
  }

  private Timestamp confirmedAt() {
    return db.queryForObject("SELECT confirmed_at FROM wk_parents WHERE id = ?", Timestamp.class, parent);
  }

  @When("відвідувач починає демо з адресою {string} мовою {string}")
  public void startsWith(String address, String lang) throws Exception {
    start(address, lang);
    assertEquals(200, world.status, answer.toString());
  }

  private static final String TICKED = "відмічено";
  private static final String UNTICKED = "не відмічено";
  private static final String ON = "увімкнено";

  @When("^відвідувач починає демо з адресою \"([^\"]*)\" і галочкою «Не хочу листів» (не відмічено|відмічено|без галочки)$")
  public void startsWithTick(String address, String tick) throws Exception {
    Map<String, Object> body = new java.util.HashMap<>(Map.of(Fields.EMAIL, address, Fields.LANG, "uk"));
    if (TICKED.equals(tick)) body.put(AccountFields.MAIL_OFFERS, false);
    if (UNTICKED.equals(tick)) body.put(AccountFields.MAIL_OFFERS, true);
    start(address, body);
    assertEquals(200, world.status, answer.toString());
  }

  @Then("^поради й пропозиції (увімкнено|вимкнено), новини (увімкнено|вимкнено), звіт про дитину увімкнено$")
  public void lettersAre(String offers, String news) {
    java.util.Set<com.pulsarkids.api.mail.model.MailSwitch> on = com.pulsarkids.api.support.StubSwitches.of(switches, switchParents, parent);
    assertEquals(ON.equals(offers), on.contains(com.pulsarkids.api.mail.model.MailSwitch.OFFERS));
    assertEquals(ON.equals(news), on.contains(com.pulsarkids.api.mail.model.MailSwitch.NEWS));
    assertTrue(on.contains(com.pulsarkids.api.mail.model.MailSwitch.DIGEST));
  }

  @Then("^згода на поради — (?:записана, підстава «(\\w+)»|не записана)$")
  public void consentIs(String basis) {
    Map<String, Object> row = db.queryForMap("SELECT offer_consent_at, offer_consent_basis FROM wk_parents WHERE id = ?", parent);
    if (basis == null) {
      assertNull(row.get("offer_consent_at"));
      assertNull(row.get("offer_consent_basis"));
    } else {
      assertNotNull(row.get("offer_consent_at"));
      assertEquals(basis, row.get("offer_consent_basis"));
    }
  }

  @When("батьки вмикають поради й пропозиції в «Розсилці»")
  public void parentsSwitchOffersOn() throws Exception {
    world().send("PUT", com.pulsarkids.api.mail.MailRoutes.SUBSCRIPTIONS, Map.of(MarketingFields.OFFERS, true), answer.get(Fields.TOKEN).asText());
    assertEquals(200, world.status);
  }

  @Given("відвідувач почав демо")
  public void started() throws Exception {
    startsWith(fresh(), "uk");
  }

  @Then("створюється непідтверджений акаунт батьків")
  public void unconfirmed() {
    assertNull(confirmedAt());
  }

  @Then("дитини в ньому ще немає — її створюють батьки")
  public void noChildYet() {
    assertEquals(0, db.queryForObject("SELECT count(*) FROM wk_children WHERE parent_id = ?", Integer.class, parent));
  }

  @Given("демо-батьки створили дитину {string}")
  public void parentsMadeAChild(String name) throws Exception {
    String id = "demo_kid_" + parent;
    world().send("PUT", Routes.STATE, Map.of(Fields.STATE, Map.of(AccountFields.ACTIVE_CHILD_ID, id, Fields.CHILDREN, List.of(Map.of(Fields.ID, id, AccountFields.PROFILE, Map.of(Fields.NAME, name))))), answer.get(Fields.TOKEN).asText());
    assertEquals(200, world.status);
  }

  @Then("в ньому одна дитина на ім'я {string}")
  public void oneChild(String name) {
    assertEquals(List.of(name), db.queryForList("SELECT name FROM wk_children WHERE parent_id = ?", String.class, parent));
  }

  @Then("відповідь дає сесію батьків")
  public void sessions() {
    Auth.User grown = Auth.verify(answer.get(Fields.TOKEN).asText());
    assertNotNull(grown);
    assertEquals(parent, grown.id());
    assertNull(grown.childId());
    assertFalse(answer.has(Fields.CHILD_TOKEN));
  }

  @Given("є підтверджений акаунт батьків")
  public void confirmedAccount() throws Exception {
    parent = world().family("confirmed", PlanTier.FREE, "uk");
    email = world.emailOf(parent);
  }

  /** Its only Auth0 user is of the Passwordless connection `email`: no password, no Google. */
  @Given("є акаунт батьків, підтверджений лише кодом із пошти")
  public void confirmedByCode() throws Exception {
    confirmedAccount();
    auth0Users = true;
    String address = email.toLowerCase(java.util.Locale.ROOT);
    Auth0Users.useDirectory(new Auth0Users.Directory() {
      @Override
      public List<String> idsOf(Auth0Users.Config config, String asked) {
        return asked.equals(address) ? List.of("email|" + UUID.randomUUID()) : List.of();
      }

      @Override
      public void delete(Auth0Users.Config config, String userId) {}
    }, new Auth0Users.Config("tenant.example.auth0.com", "mgmt", "secret"));
  }

  @Then("відповідь веде на вхід кодом із пошти")
  public void leadsToCode() {
    assertTrue(answer.path(Fields.BY_CODE).asBoolean(false), answer.toString());
  }

  @Then("відповідь веде на звичайний вхід")
  public void leadsToPassword() {
    assertFalse(answer.path(Fields.BY_CODE).asBoolean(false), answer.toString());
  }

  @When("хтось починає демо з адресою цього акаунта")
  public void startsWithThatAddress() throws Exception {
    answer = world().send("POST", Routes.DEMO_START, Map.of(Fields.EMAIL, email, Fields.LANG, "uk"), null);
  }

  @Given("демо почали з адресою {string}")
  public void begunWith(String address) throws Exception {
    startsWith(address, "uk");
  }

  @When("хтось знову починає демо з адресою {string}")
  public void startsAgain(String address) throws Exception {
    answer = world().send("POST", Routes.DEMO_START, Map.of(Fields.EMAIL, address, Fields.LANG, "uk"), null);
  }

  @Then("демо не створюється, а відповідь — {string}")
  public void refused(String code) {
    assertEquals(409, world.status, answer.toString());
    assertEquals(code, answer.get(Fields.ERROR).asText());
    assertFalse(answer.has(Fields.TOKEN));
    assertEquals(1, db.queryForObject("SELECT COUNT(*) FROM wk_parents WHERE lower(email) = lower(?)", Integer.class, email));
  }

  @When("з однієї мережевої адреси починають демо {int} разів за годину")
  public void manyTimes(int times) throws Exception {
    for (int i = 0; i < times; i++) start(fresh(), "uk");
  }

  @Then("одинадцята спроба відхиляється з відповіддю {string}")
  public void eleventhRefused(String code) {
    assertEquals(429, world.status, answer.toString());
    assertEquals(code, answer.get(Fields.ERROR).asText());
    assertEquals(0, db.queryForObject("SELECT COUNT(*) FROM wk_parents WHERE email = ?", Integer.class, email));
  }

  @Then("план акаунта — Безкоштовний")
  public void freePlan() {
    // Every plan but the free one is a subscription in Stripe; a demo never has a customer there.
    assertEquals(0, db.queryForObject("SELECT COUNT(*) FROM wk_parents WHERE id = ? AND (stripe_customer_test IS NOT NULL OR stripe_customer_live IS NOT NULL)", Integer.class, parent));
  }

  @Then("сценарій Brevo {string} отримує для цієї адреси один лист {string}")
  public void oneLetter(String automation, String template) {
    JsonNode letter = demoLetter();
    assertEquals(automation, letter.get("list").asText(), letter.toString());
    assertEquals(template, letter.at("/template/id").asText());
    // The button opens the demo's parents' area itself, no sign-in page (`DemoService.resume`).
    assertTrue(letter.at("/template/variables/CABINET_URL").asText().contains(Routes.DEMO_RESUME + "?" + Fields.TOKEN + "=" + DemoTokens.sign(parent)), letter.toString());
  }

  @Then("інших листів — залучення, звіту, новин — непідтверджена адреса не отримує")
  public void noOtherLetters() {
    Instant later = Instant.now().plus(Duration.ofDays(2));
    // The engagement letters are Brevo's: an unconfirmed address never gets into the programme's list.
    assertFalse(engagement.forBrevo(switchParents.findById(parent).orElseThrow(), true, EngagementService.Contact.NONE, later).member());
    lockedGames.pass(later);
    world.deliver(outbox);
    assertEquals(0, world.to(parent).size(), world.to(parent).toString());
    assertEquals(1, com.pulsarkids.api.support.StubLetters.to(email).size());
  }

  @When("демо-батьки починають оплату плану")
  public void pays() throws Exception {
    answer = world.send("POST", Routes.BILLING_CHECKOUT, Map.of(Fields.PLAN, "family", Fields.PERIOD, "year", Fields.CHILDREN, 1), answer.get(Fields.TOKEN).asText());
  }

  @Then("оплата не починається, а відповідь — {string}")
  public void notPaid(String code) {
    assertEquals(403, world.status, answer.toString());
    assertEquals(code, answer.get(Fields.ERROR).asText());
  }

  @When("демо-батьки входять зі своєю адресою")
  public void signsIn() throws Exception {
    answer = world.send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email), null);
    assertEquals(200, world.status, answer.toString());
  }

  /**
   * Auth0's one-time code by email (`?otp=1` of the parents' login): the ID token of the Passwordless connection — `sub`
   * `email|…`, `email_verified` true — signs the demo's parents in and confirms that very account; no password.
   */
  @When("демо-батьки вводять код із пошти")
  public void entersCode() throws Exception {
    answer = world.send("POST", Routes.AUTH_LOGIN, Map.of(AccountFields.ID_TOKEN, auth0Token("email|" + UUID.randomUUID(), true)), null);
    assertEquals(200, world.status, answer.toString());
  }

  /** The users of Auth0 as the API asks them (`Auth0Users`): none with a password; the confirmed ones noted. */
  private final List<String> markedConfirmed = new ArrayList<>();

  @Given("в Auth0 у цієї адреси ще немає пароля")
  public void noPasswordYet() {
    auth0Users = true;
    markedConfirmed.clear();
    Auth0Users.useDirectory(new Auth0Users.Directory() {
      @Override
      public List<String> idsOf(Auth0Users.Config config, String asked) {
        return List.of("email|" + UUID.randomUUID());
      }

      @Override
      public void delete(Auth0Users.Config config, String userId) {}

      @Override
      public void verifyEmail(Auth0Users.Config config, String userId) {
        markedConfirmed.add(userId);
      }
    }, new Auth0Users.Config(TENANT, "mgmt", "secret"));
  }

  @Then("вхід просить задати пароль на реєстрації Auth0")
  public void asksPassword() {
    assertTrue(answer.path(AccountFields.NEEDS_PASSWORD).asBoolean(false), answer.toString());
    assertFalse(answer.path(AccountFields.PROOF).asText("").isBlank(), answer.toString());
    assertNotNull(confirmedAt());
  }

  @When("батьки задають пароль на реєстрації Auth0 і повертаються")
  public void setsPassword() throws Exception {
    String proof = answer.path(AccountFields.PROOF).asText();
    // Auth0's sign-up makes a password user whose address it has not confirmed yet (its letter is on the way).
    answer = world.send("POST", Routes.AUTH_LOGIN, Map.of(AccountFields.ID_TOKEN, auth0Token(PASSWORD_USER, false), AccountFields.PROOF, proof), null);
  }

  @When("хтось без коду реєструє цю адресу з паролем на Auth0")
  public void signsUpWithoutCode() throws Exception {
    answer = world.send("POST", Routes.AUTH_LOGIN, Map.of(AccountFields.ID_TOKEN, auth0Token(PASSWORD_USER, false)), null);
  }

  @Then("вони входять, і Auth0 знає, що адресу підтверджено")
  public void inAndConfirmed() {
    assertEquals(200, world.status, answer.toString());
    assertFalse(answer.path(AccountFields.NEEDS_PASSWORD).asBoolean(false), answer.toString());
    assertEquals(parent, answer.at("/user/id").asInt());
    assertEquals(List.of(PASSWORD_USER), markedConfirmed);
  }

  @Then("вхід чекає підтвердження пошти листом Auth0")
  public void waitsForLetter() {
    assertEquals("email_not_verified", answer.path(Fields.ERROR).asText(), answer.toString());
    assertTrue(markedConfirmed.isEmpty());
  }

  private static final String PASSWORD_USER = "auth0|password-user";

  /**
   * An ID token of the stand-in Auth0 tenant (`sub`: `email|…` — the code by email, `auth0|…` — a password), the tenant
   * stood up the first time.
   */
  private String auth0Token(String sub, boolean verified) throws Exception {
    if (keys == null) {
      KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
      generator.initialize(2048);
      keys = generator.generateKeyPair();
    }
    if (!auth0) {
      auth0DomainBefore = Env.get(Vars.VITE_AUTH0_DOMAIN, null);
      auth0ClientBefore = Env.get(Vars.VITE_AUTH0_CLIENT_ID, null);
      auth0 = true;
      Env.set(Vars.VITE_AUTH0_DOMAIN, TENANT);
      Env.set(Vars.VITE_AUTH0_CLIENT_ID, CLIENT_ID);
      RSAPublicKey key = (RSAPublicKey) keys.getPublic();
      Auth0.useKeySource((domain) -> {
        var jwks = Json.object();
        jwks.putArray("keys").addObject().put("kty", "RSA").put("kid", KEY_ID).put("use", "sig").put("alg", "RS256")
            .put("n", B64.encodeToString(unsigned(key.getModulus().toByteArray())))
            .put("e", B64.encodeToString(unsigned(key.getPublicExponent().toByteArray())));
        return jwks;
      });
    }
    long now = Instant.now().getEpochSecond();
    var claims = Json.object().put("iss", "https://" + TENANT + "/").put("aud", CLIENT_ID).put(AccountFields.SUB, sub)
        .put(Fields.EMAIL, email).put(AccountFields.EMAIL_VERIFIED, verified).put("iat", now).put("exp", now + 300);
    String signed = B64.encodeToString(("{\"alg\":\"RS256\",\"typ\":\"JWT\",\"kid\":\"" + KEY_ID + "\"}").getBytes(StandardCharsets.UTF_8))
        + "." + B64.encodeToString(Json.write(claims).getBytes(StandardCharsets.UTF_8));
    Signature signer = Signature.getInstance("SHA256withRSA");
    signer.initSign(keys.getPrivate());
    signer.update(signed.getBytes(StandardCharsets.US_ASCII));
    return signed + "." + B64.encodeToString(signer.sign());
  }

  private static KeyPair keys;

  private static byte[] unsigned(byte[] bytes) {
    return bytes.length > 1 && bytes[0] == 0 ? Arrays.copyOfRange(bytes, 1, bytes.length) : bytes;
  }

  @Then("акаунт підтверджено і вхід рахується як реєстрація")
  public void confirmedNow() {
    assertNotNull(confirmedAt());
    assertTrue(answer.get(Fields.CREATED).asBoolean(), answer.toString());
    assertEquals(parent, answer.at("/user/id").asInt());
  }

  @Then("дитина {string} лишається в акаунті")
  public void childStays(String name) {
    oneChild(name);
  }

  @Given("відвідувач почав демо {int} день тому і більше не заходив")
  public void startedLongAgo(int days) throws Exception {
    started();
    ago(days);
  }

  @Given("є підтверджений акаунт батьків, у який не заходили {int} день")
  public void confirmedUnused(int days) throws Exception {
    confirmedAccount();
    ago(days);
  }

  private void ago(int days) {
    Timestamp at = Timestamp.from(Instant.now().minus(Duration.ofDays(days)));
    db.update("UPDATE wk_parents SET created_at = ?, last_seen_at = ? WHERE id = ?", at, at, parent);
  }

  @When("минає щогодинна перевірка")
  public void sweep() {
    demos.sweep(Instant.now());
  }

  @Then("акаунт, демо-дитина і прогрес видаляються")
  public void gone() {
    assertEquals(0, db.queryForObject("SELECT COUNT(*) FROM wk_parents WHERE id = ?", Integer.class, parent));
    assertEquals(0, db.queryForObject("SELECT COUNT(*) FROM wk_children WHERE parent_id = ?", Integer.class, parent));
  }

  @Then("акаунт лишається")
  public void stays() {
    assertEquals(1, db.queryForObject("SELECT COUNT(*) FROM wk_parents WHERE id = ?", Integer.class, parent));
  }

  /** Where the letter's button led last (the redirect's `Location`). */
  private String landed;

  private String pressLetterButton() throws Exception {
    HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + Routes.DEMO_RESUME + "?" + Fields.TOKEN + "=" + DemoTokens.sign(parent))).GET().build();
    HttpResponse<Void> res = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.discarding());
    assertEquals(302, res.statusCode());
    return res.headers().firstValue("Location").orElseThrow();
  }

  @When("батьки натискають кнопку листа «Ви почали демо»")
  public void pressesLetterButton() throws Exception {
    landed = pressLetterButton();
  }

  @Then("вони потрапляють у кабінет батьків уже з сесією свого демо-акаунта")
  public void inTheCabinet() {
    assertTrue(landed.contains("/parent#demo="), landed);
    String[] sessions = landed.substring(landed.indexOf("#demo=") + "#demo=".length()).split("~");
    Auth.User grown = Auth.verify(sessions[0]);
    assertNotNull(grown);
    assertEquals(parent, grown.id());
    assertNull(grown.childId());
    Auth.User child = Auth.verify(sessions[1]);
    assertNotNull(child);
    assertEquals(parent, child.id());
  }

  @Then("коли акаунт уже підтверджено, та сама кнопка веде на звичайний вхід з цією адресою")
  public void confirmedGoesToSignIn() throws Exception {
    db.update("UPDATE wk_parents SET confirmed_at = now() WHERE id = ?", parent);
    landed = pressLetterButton();
    assertFalse(landed.contains("#demo="), landed);
    assertTrue(landed.contains("/parent-login?" + Fields.EMAIL + "="), landed);
    assertEquals(email, URLDecoder.decode(landed.substring(landed.indexOf('=') + 1), StandardCharsets.UTF_8));
  }

  @Then("лист каже, що демо відкрито з усіма іграми на 7 днів, і пропонує «Сімейний» окремою кнопкою")
  public void letterSays() {
    JsonNode letter = demoLetter();
    String subject = letter.get("subject").asText().toLowerCase();
    assertTrue(subject.contains("демо") && subject.contains("7 днів"), letter.toString());
    assertEquals(email, letter.at("/template/variables/USER_EMAIL").asText(), letter.toString());
    String upgrade = letter.at("/template/variables/UPGRADE_URL").asText();
    assertTrue(upgrade.contains(Routes.DEMO_RESUME + "?" + Fields.TOKEN + "=" + DemoTokens.sign(parent)) && upgrade.endsWith("&" + Fields.NEXT + "=" + PlanTier.FAMILY.wire()), upgrade);
    String text = messages.text(com.pulsarkids.api.common.i18n.Plural.key(MailText.DEMO_TEXT.getKey(), Lang.UK, 7), Lang.UK, email, "", "", "", "7");
    assertTrue(text.contains("усі ігри на 7 днів") && text.contains("«Сімейний»") && text.contains(email), text);
    // Family's free days come from the plans (the stand-in has 7), in the form the number takes.
    assertEquals("7 днів безкоштовно · Без реклами", letter.at("/template/variables/TRIAL_BADGE").asText(), letter.toString());
    assertEquals("Спробувати «Сімейний» 7 днів безкоштовно", letter.at("/template/variables/UPGRADE_BUTTON").asText(), letter.toString());
  }

  @Given("у Stripe «Сімейний» без пробного періоду")
  public void noTrial() throws Exception {
    world();
    com.pulsarkids.api.support.StubPerks.trialDays = 0;
  }

  @Given("у Stripe демо триває {int} днів")
  public void demoDays(int days) throws Exception {
    world();
    com.pulsarkids.api.support.StubDemoTerms.days = days;
  }
  @Then("тема й заголовок листа кажуть «усі ігри на {int} днів», а розклад — {string} і {string}")
  public void letterDays(int days, String week, String after) {
    JsonNode letter = demoLetter();
    String said = "усі ігри на " + days + " днів";
    assertTrue(letter.get("subject").asText().contains(said), letter.toString());
    assertTrue(letter.at("/template/variables/TITLE").asText().contains(said), letter.toString());
    assertTrue(letter.at("/template/variables/TERMS").asText().contains(days + " днів"), letter.toString());
    assertEquals(week, letter.at("/template/variables/WEEK_DAYS").asText(), letter.toString());
    assertEquals(after, letter.at("/template/variables/AFTER_DAY").asText(), letter.toString());
  }
  @Then("картка «Сімейного» в листі не обіцяє безкоштовних днів")
  public void noTrialInLetter() {
    JsonNode letter = demoLetter();
    assertEquals("Без реклами", letter.at("/template/variables/TRIAL_BADGE").asText(), letter.toString());
    assertEquals("Обрати «Сімейний»", letter.at("/template/variables/UPGRADE_BUTTON").asText(), letter.toString());
  }

  // ---------------------------------------------------------------------------
  // The demo's week of every game
  // ---------------------------------------------------------------------------

  @Given("оплату ввімкнено")
  public void paidModeOn() {
    if (paidBefore == null) {
      paidBefore = siteSettings.paidModeStored();
      paidSinceBefore = settings.findById(SettingsService.PAID_SINCE_KEY).map((row) -> row.getValue()).orElse(null);
    }
    // Paying began long ago, as on the live site: a demo begun days ago is no founder (made before paying, Max).
    siteSettings.setSetting(SettingsService.PAID_SINCE_KEY, com.fasterxml.jackson.databind.node.TextNode.valueOf(Instant.now().minus(Duration.ofDays(60)).toString()));
    siteSettings.setPaidMode(true);
  }

  @Given("демо почали {int} днів тому")
  public void startedDaysAgo(int days) throws Exception {
    started();
    // A minute past the day, so the seventh day is over and the sixth not yet.
    Timestamp at = Timestamp.from(Instant.now().minus(Duration.ofDays(days)).minus(Duration.ofMinutes(days == 0 ? 0 : 1)));
    db.update("UPDATE wk_parents SET created_at = ? WHERE id = ?", at, parent);
  }

  @Then("в демо відкриті всі ігри, одна дитина і 15 хвилин гри на день")
  public void everyGame() {
    Allowance allowance = allowances.allowanceOf(parent);
    assertEquals(PlanTier.BASIC, allowance.rights().tier(), allowance.toString());
    assertTrue(GameIndex.ids().stream().allMatch(allowance::open), "every game is open in the demo's first week");
    assertEquals(1, allowance.children());
    assertFalse(allowance.screenTime());
    assertEquals(Defaults.FREE_DAILY_MINUTES, allowance.dailyMinutes());
    assertNotNull(allowance.demoFullGamesUntil());
  }

  private JsonNode state() throws Exception {
    return world().send("GET", Routes.STATE, null, answer.get(Fields.TOKEN).asText());
  }

  @Then("стан акаунта каже, до якого часу відкриті всі ігри")
  public void stateSaysUntil() throws Exception {
    JsonNode state = state();
    String until = state.findPath(AccountFields.DEMO_FULL_GAMES_UNTIL).asText();
    Instant created = db.queryForObject("SELECT created_at FROM wk_parents WHERE id = ?", Timestamp.class, parent).toInstant();
    assertEquals(created.plus(Duration.ofDays(demoTerms.days())), Instant.parse(until), state.toString());
  }

  @Then("в демо відкриті лише ігри Безкоштовного плану")
  public void freeGamesOnly() {
    Allowance allowance = allowances.allowanceOf(parent);
    assertEquals(PlanTier.FREE, allowance.rights().tier(), allowance.toString());
    assertNull(allowance.demoFullGamesUntil());
  }

  @Then("стан акаунта більше не каже, до якого часу відкриті всі ігри")
  public void stateSaysNoUntil() throws Exception {
    JsonNode state = state();
    assertTrue(state.findPath(AccountFields.DEMO_FULL_GAMES_UNTIL).isMissingNode(), state.toString());
    assertFalse(state.findPath(AccountFields.CONFIRMED).asBoolean(true), state.toString());
  }

  // ---------------------------------------------------------------------------
  // The letter's second button
  // ---------------------------------------------------------------------------

  private String pressFamilyButton() throws Exception {
    HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + Routes.DEMO_RESUME + "?" + Fields.TOKEN + "=" + DemoTokens.sign(parent) + "&" + Fields.NEXT + "=" + PlanTier.FAMILY.wire())).GET().build();
    HttpResponse<Void> res = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.discarding());
    assertEquals(302, res.statusCode());
    return res.headers().firstValue("Location").orElseThrow();
  }

  private static final String FAMILY_YEAR = Fields.PLAN + "=" + PlanTier.FAMILY.wire() + "&" + Fields.PERIOD + "=year";

  @When("батьки натискають у листі «Спробувати «Сімейний» 7 днів безкоштовно»")
  public void pressesFamilyButton() throws Exception {
    landed = pressFamilyButton();
  }

  @Then("вони потрапляють у кабінет свого демо, де відкривається оплата «Сімейного» на рік")
  public void inTheCabinetWithFamily() {
    assertTrue(landed.contains("/parent?" + FAMILY_YEAR + "#demo="), landed);
    Auth.User grown = Auth.verify(landed.substring(landed.indexOf("#demo=") + "#demo=".length()).split("~")[0]);
    assertNotNull(grown);
    assertEquals(parent, grown.id());
  }

  @Then("коли акаунт уже підтверджено, ця кнопка веде на вхід з цією адресою і тим самим планом")
  public void confirmedFamilyGoesToSignIn() throws Exception {
    db.update("UPDATE wk_parents SET confirmed_at = now() WHERE id = ?", parent);
    landed = pressFamilyButton();
    assertFalse(landed.contains("#demo="), landed);
    assertTrue(landed.contains("/parent-login?") && landed.contains(Fields.EMAIL + "=" + java.net.URLEncoder.encode(email, StandardCharsets.UTF_8)) && landed.endsWith("&" + FAMILY_YEAR), landed);
  }
}
