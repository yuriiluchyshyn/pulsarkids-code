package com.pulsarkids.api.bdd;

import com.pulsarkids.api.model.account.AccountFields;
import com.pulsarkids.api.model.billing.BillingFields;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.core.MailTokens;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.mail.model.brevo.BrevoAttribute;
import com.pulsarkids.api.mail.model.engagement.EngagementStatus;
import com.pulsarkids.api.mail.model.engagement.EngagementStep;
import com.pulsarkids.api.mail.service.engagement.EngagementProgramme;
import com.pulsarkids.api.mail.service.engagement.EngagementLetter;
import com.pulsarkids.api.mail.service.engagement.EngagementService;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.subscription.promo.PromoCodeService;
import com.pulsarkids.api.service.i18n.Messages;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.pulsarkids.api.support.StubPerks;
import com.pulsarkids.api.support.TestEnv;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * The steps of docs/specs/features/engagement-letters.feature and admin-mailings.feature (@api). Plans and codes are
 * `StubPerks` (the @stripe scenario uses the real ones), Brevo is a stand-in on this machine; a moment that comes is
 * what `BrevoSync` would write into each family's contact then (`EngagementService.forBrevo`). Moments are Kyiv's.
 */
public class EngagementSteps {
  private static final ZoneId KYIV = ZoneId.of("Europe/Kyiv");
  private static final DateTimeFormatter AT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
  private static final HttpClient HTTP = HttpClient.newHttpClient();

  @LocalServerPort
  int port;

  @Autowired
  EngagementProgramme engagementProgramme;
  @Autowired
  EngagementService engagement;

  @Autowired
  SettingsService siteSettings;

  @Autowired
  Messages messages;

  @Autowired
  PromoCodeService promoCodes;

  @Autowired
  EngagementPerks perks;

  @Autowired
  JdbcTemplate db;

  private final Map<String, Integer> ids = new HashMap<>();
  private final Map<String, String> tokens = new HashMap<>();
  private final Map<String, String> before = new HashMap<>();
  private final List<JsonNode> letters = new java.util.concurrent.CopyOnWriteArrayList<>();
  /** Brevo's mail on this machine. */
  private com.pulsarkids.api.support.BrevoMailStub brevo;
  /** The families that played: their letters are read in the played wording. */
  private final java.util.Set<String> played = new java.util.HashSet<>();
  private Integer refusedWith;
  private JsonNode page;

  @Before(value = "@api and not @stripe", order = 50)
  public void clean() {
    StubPerks.campaign = false;
    StubPerks.noCodes = false;
    StubPerks.CODES.clear();
    StubPerks.TIERS.clear();
  }

  private void begin() throws Exception {
    if (brevo != null) return;
    StubPerks.on = true;
    brevo = com.pulsarkids.api.support.BrevoMailStub.start(letters::add, () -> false);
    for (String name : List.of("BREVO_API_KEY", "BREVO_ENDPOINT")) before.put(name, Env.get(name));
    Env.set("BREVO_API_KEY", "xkeysib-test");
    Env.set("BREVO_ENDPOINT", brevo.endpoint());
  }

  @After(value = "@api", order = 150)
  public void end() {
    StubPerks.on = false;
    if (brevo != null) {
      brevo.stop();
      brevo = null;
      before.forEach(Env::set);
    }
    if (!ids.isEmpty()) {
      db.update("DELETE FROM wk_settings WHERE key = ?", EngagementProgramme.SETTING);
      for (Map.Entry<String, Integer> one : ids.entrySet()) {
        db.update("DELETE FROM wk_mail_log WHERE parent_id = ? OR address = ?", one.getValue(), one.getKey());
        try {
          send("DELETE", Routes.ADMIN_USERS + "?id=" + one.getValue(), null, null);
        } catch (Exception ignored) {
          // the account of a scenario that failed half-way
        }
      }
    }
  }

  private static Instant at(String moment) {
    return LocalDateTime.parse(moment, AT).atZone(KYIV).toInstant();
  }

  private JsonNode send(String method, String path, Object body, String token) throws Exception {
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
        .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(Json.write(body)))
        .header("x-admin-key", TestEnv.ADMIN_KEY);
    if (body != null) request.header("Content-Type", "application/json");
    if (token != null) request.header("Authorization", "Bearer " + token);
    HttpResponse<String> res = HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString());
    refusedWith = res.statusCode();
    return res.body().isEmpty() ? Json.object() : Json.parse(res.body());
  }

  private void setting(boolean on, Instant since) {
    var value = Json.object().put(Fields.ENABLED, on);
    if (since != null) value.put("since", since.toString());
    siteSettings.setSetting(EngagementProgramme.SETTING, value);
  }

  @Given("програму залучення ввімкнено {string}")
  public void on(String moment) throws Exception {
    begin();
    setting(true, at(moment));
  }

  @Given("програму залучення не вмикали")
  public void never() throws Exception {
    begin();
    db.update("DELETE FROM wk_settings WHERE key = ?", EngagementProgramme.SETTING);
  }

  @When("програму залучення вимкнено")
  public void off() {
    engagementProgramme.switchTo(false, Instant.now());
  }

  @Given("родина {string}: країна {string}, реєстрація {string}")
  public void family(String email, String country, String moment) throws Exception {
    begin();
    JsonNode in = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email, AccountFields.CREATE, true), null);
    int id = in.at("/user/id").asInt();
    ids.put(email, id);
    tokens.put(email, in.get("token").asText());
    // Made then, and confirmed then — as every account but a demo is.
    Timestamp made = Timestamp.from(at(moment));
    db.update("UPDATE wk_parents SET country = ?, created_at = ?, confirmed_at = ?, lang = 'uk', time_zone = 'Europe/Kyiv' WHERE id = ?",
        country.isEmpty() ? null : country.toLowerCase(), made, made, id);
  }

  @Given("родина {string} має план {string}")
  public void plan(String email, String tier) {
    StubPerks.TIERS.put(ids.get(email), Wire.of(PlanTier.class, tier));
  }

  @Given("родина {string} вимкнула поради й пропозиції")
  public void noOffers(String email) throws Exception {
    send("PUT", MailRoutes.SUBSCRIPTIONS, Map.of("offers", false), tokens.get(email));
    assertEquals(200, refusedWith);
  }

  @Given("родина {string} натиснула «Відписатися»")
  public void unsubscribes(String email) throws Exception {
    send("POST", MailRoutes.UNSUBSCRIBE + "?t=" + MailTokens.sign(ids.get(email)) + "&kind=offers", null, null);
    assertEquals(200, refusedWith);
  }

  @Given("родина {string} вимкнена власником")
  public void disabled(String email) {
    db.update("UPDATE wk_parents SET disabled = TRUE WHERE id = ?", ids.get(email));
  }

  @Given("родина {string} не відповіла про листи")
  public void notAnswered(String email) {
    assertNull(consentOf(email));
  }

  @Given("родина {string} погодилася на листи")
  public void agreed(String email) throws Exception {
    send("PUT", MailRoutes.SUBSCRIPTIONS, Map.of("offers", true), tokens.get(email));
    assertNotNull(consentOf(email));
    db.update("UPDATE wk_parents SET offer_consent_at = created_at WHERE id = ?", ids.get(email));
  }

  @Given("родина {string} погодилася на листи {string}")
  public void agreedAt(String email, String moment) throws Exception {
    agreed(email);
    db.update("UPDATE wk_parents SET offer_consent_at = ? WHERE id = ?", Timestamp.from(at(moment)), ids.get(email));
  }

  private Timestamp consentOf(String email) {
    return db.queryForObject("SELECT offer_consent_at FROM wk_parents WHERE id = ?", Timestamp.class, ids.get(email));
  }

  @Then("згоди родини {string} не записано")
  public void noConsent(String email) {
    assertNull(consentOf(email));
  }

  @Given("на вітрині діє акція")
  public void campaign() {
    StubPerks.campaign = true;
  }

  @Given("знижки в листах для ЄС увімкнено")
  public void euDiscounts() {
    engagementProgramme.discountsInEu(true);
  }

  @Given("родина {string} ще не грала")
  public void newcomer(String email) {
    assertTrue(ids.containsKey(email));
  }

  @Given("родина {string} виконала {int} завдань")
  public void played(String email, int tasks) {
    String child = "en-child-" + ids.get(email);
    played.add(email);
    db.update("INSERT INTO wk_children (id, parent_id, name) VALUES (?, ?, 'Оля')", child, ids.get(email));
    db.update("INSERT INTO wk_child_stats (child_id, tasks_completed) VALUES (?, ?) ON CONFLICT (child_id) DO UPDATE SET tasks_completed = EXCLUDED.tasks_completed", child, tasks);
  }

  /** What the server gave Brevo for each family at the scenario's last moment: its place in the list and its words. */
  private final Map<String, EngagementService.ForBrevo> contacts = new HashMap<>();
  /** What Brevo keeps of each family's contact: its status and its engagement list, as the server and the automations left them. */
  private final Map<String, EngagementService.Contact> kept = new HashMap<>();

  private EngagementService.Contact brevoOf(String email) {
    return kept.getOrDefault(email, EngagementService.Contact.NONE);
  }

  /** A pass of `BrevoSync` at that moment, without Brevo: what it would write for every family, kept as Brevo would. */
  @When("настає {string}")
  public void pass(String moment) {
    for (Map.Entry<String, Integer> one : ids.entrySet()) {
      EngagementService.ForBrevo made = engagement.forBrevo(parent(one.getKey()), perks.free(one.getValue()), brevoOf(one.getKey()), at(moment));
      contacts.put(one.getKey(), made);
      Object status = made.attributes().get(BrevoAttribute.ENGAGEMENT_LETTER_STATUS.name());
      EngagementStatus now = status == null ? brevoOf(one.getKey()).status() : Wire.of(EngagementStatus.class, status.toString());
      Object tries = made.attributes().get(BrevoAttribute.ENGAGEMENT_CODE_TRIES.name());
      int codeTries = tries == null ? brevoOf(one.getKey()).codeTries() : ((Number) tries).intValue();
      kept.put(one.getKey(), new EngagementService.Contact(now, made.list(), codeTries));
    }
  }

  /** What a letter's automation in Brevo does after sending it (scripts/brevo-workflow.mjs). */
  @When("Brevo надіслав родині {string} лист {string}")
  public void brevoSent(String email, String step) {
    EngagementStep letter = Wire.of(EngagementStep.class, step);
    EngagementStatus sent = EngagementStatus.valueOf(letter.name() + "_SENT");
    EngagementStep next = letter == EngagementStep.DAY_3 ? EngagementStep.DAY_3 : sent.getNext();
    kept.put(email, new EngagementService.Contact(sent, next));
  }

  @When("у Brevo минула пауза після листа дня 3 родини {string}")
  public void codesDue(String email) {
    kept.put(email, new EngagementService.Contact(EngagementStatus.DAY_7_CODE_NEEDED, null));
  }

  @Given("родина {string} дійшла до листа дня 7")
  public void atDaySeven(String email) {
    codesDue(email);
  }

  @Given("Stripe не дає особистих кодів")
  public void noCodes() {
    StubPerks.noCodes = true;
  }

  @When("Stripe знову дає коди")
  public void codesAgain() {
    StubPerks.noCodes = false;
  }

  @Then("родина {string} у списку листа {string}")
  public void inList(String email, String step) {
    assertEquals(step, contact(email).list() == null ? "жодного" : contact(email).list().wire());
  }

  @Then("статус листів родини {string} — {string}")
  public void statusIs(String email, String status) {
    assertEquals(status, brevoOf(email).status() == null ? "порожній" : brevoOf(email).status().wire());
  }

  private EngagementService.ForBrevo contact(String email) {
    assertTrue(contacts.containsKey(email), "no moment has come for " + email);
    return contacts.get(email);
  }

  @Then("родина {string} у програмі")
  public void member(String email) {
    assertTrue(contact(email).member(), email);
  }

  @Then("родина {string} не в програмі")
  public void notMember(String email) {
    assertFalse(contact(email).member(), email);
    assertNull(contact(email).list(), email);
    assertTrue(contact(email).attributes().isEmpty(), contact(email).attributes().toString());
  }

  private static String prefix(String step) {
    return "E" + step.substring(step.indexOf('_') + 1) + "_";
  }

  /** The words of one letter as the contact holds them: its own attributes, of the family's variant where it has two. */
  private String letter(String email, String step) {
    String start = prefix(step);
    String mine = played.contains(email) ? "_P" : "_N";
    String other = played.contains(email) ? "_N" : "_P";
    StringBuilder out = new StringBuilder();
    contact(email).attributes().forEach((name, value) -> {
      if (name.startsWith(start) && !name.endsWith(other)) out.append(name).append('=').append(value).append('\n');
    });
    assertFalse(out.isEmpty(), "no letter " + step + " in " + contact(email).attributes().keySet());
    // A letter keeps «−30 %» together with a non-breaking space; the specification writes a plain one.
    return out.toString().replace('\u00a0', ' ').replace("&amp;", "&");
  }

  @Then("лист {string} родини {string} містить {string}")
  public void letterHas(String step, String email, String text) {
    assertTrue(letter(email, step).contains(text), letter(email, step));
  }

  @Then("лист {string} родини {string} не містить {string}")
  public void letterHasNot(String step, String email, String text) {
    assertFalse(letter(email, step).contains(text), letter(email, step));
  }

  @Then("у контакті родини {string} є лист {string} для тих, що грали, і для тих, що ще не грали")
  public void bothWordings(String email, String step) {
    for (String variant : List.of("_P", "_N")) {
      String subject = prefix(step) + EngagementLetter.SUBJECT_VAR + variant;
      assertTrue(contact(email).attributes().containsKey(subject), subject + " in " + contact(email).attributes().keySet());
    }
  }

  @Then("у контакті родини {string} листа {string} ще немає")
  public void noLetterYet(String email, String step) {
    assertTrue(contact(email).attributes().keySet().stream().noneMatch((name) -> name.startsWith(prefix(step))), contact(email).attributes().keySet().toString());
  }

  @Then("у контакті родини {string} є посилання керування листами")
  public void manageLink(String email) throws Exception {
    assertTrue(String.valueOf(contact(email).attributes().get("MANAGE_URL")).contains("/parent/mail?t="), contact(email).attributes().toString());
    assertTrue(java.nio.file.Files.readString(TEMPLATES.resolve("uk/ENGAGEMENT-day-zero.html")).contains("MANAGE_URL"));
  }

  private static final java.util.regex.Pattern WAIT = java.util.regex.Pattern.compile("\\{ day: '(\\d+)', wait: '([A-Z0-9]+)' }");

  @Then("сценарій Brevo шле листи {string} з паузами {string}")
  public void schedule(String days, String waits) throws Exception {
    List<String> gotDays = new ArrayList<>();
    List<String> gotWaits = new ArrayList<>();
    var found = WAIT.matcher(java.nio.file.Files.readString(java.nio.file.Path.of("../scripts/brevo-workflow.mjs")));
    while (found.find()) {
      gotDays.add("день " + found.group(1));
      gotWaits.add(found.group(2));
    }
    assertEquals(days, String.join(", ", gotDays));
    assertEquals(waits, String.join(", ", gotWaits));
  }

  @Autowired
  com.pulsarkids.api.data.account.ParentRepository parents;

  private com.pulsarkids.api.data.account.Parent parent(String email) {
    return parents.findById(ids.get(email)).orElseThrow();
  }

  private static final java.nio.file.Path TEMPLATES = java.nio.file.Path.of("../pulsar-kids-mail-templates/email-templates");

  @Then("шаблон {string} містить {string}")
  public void templateHas(String file, String text) throws Exception {
    assertTrue(java.nio.file.Files.readString(TEMPLATES.resolve(file)).replace('\u00a0', ' ').contains(text), file);
  }

  @Then("шаблони програми — рівно: день 0 і дні 1, 3, 7, 14 у двох варіантах")
  public void templatesAre() throws Exception {
    List<String> wanted = new ArrayList<>(List.of("zero"));
    for (String day : List.of("one", "three", "seven", "fourteen")) for (String wording : List.of("new", "played")) wanted.add(day + "-" + wording);
    List<String> names = wanted.stream().map((name) -> "ENGAGEMENT-day-" + name + ".html").sorted().toList();
    for (Lang lang : Lang.values()) {
      try (var files = java.nio.file.Files.list(TEMPLATES.resolve(lang.wire()))) {
        assertEquals(names, files.map((f) -> f.getFileName().toString()).filter((f) -> f.startsWith("ENGAGEMENT-")).sorted().toList(), lang.wire());
      }
    }
  }

  /** Every word the letters can say: their texts and the fixed words of their templates (pulsar-kids-mail-templates/email-templates/<lang>/ENGAGEMENT-day-*). */
  private List<String> words() {
    List<String> out = new ArrayList<>();
    for (MailText text : MailText.values()) {
      if (!text.name().startsWith("ENGAGEMENT")) continue;
      for (String key : text.keys()) for (Lang lang : Lang.values()) out.add(messages.text(key, lang, "1").toLowerCase());
    }
    for (Lang lang : Lang.values()) {
      try (var files = java.nio.file.Files.list(TEMPLATES.resolve(lang.wire()))) {
        for (var file : files.filter((f) -> f.getFileName().toString().startsWith("ENGAGEMENT-day-")).toList()) {
          out.add(java.nio.file.Files.readString(file).replaceAll("<[^>]+>", " ").toLowerCase());
        }
      } catch (java.io.IOException err) {
        throw new IllegalStateException(err);
      }
    }
    return out;
  }

  @Then("жоден лист не каже, що родина щойно зареєструвалася")
  public void noSignUp() {
    for (String text : words()) for (String word : List.of("зареєстр", "signed up", "registered", "rejestr")) assertFalse(text.contains(word), text);
  }

  @Then("жоден лист не містить слів {string}")
  public void noWords(String list) {
    for (String text : words()) for (String word : list.split(", ")) assertFalse(text.contains(word), text);
  }

  // ---- The code in Stripe ------------------------------------------------------------------------------------------

  @Given("родини {string} і {string} на Безкоштовному")
  public void free(String one, String other) throws Exception {
    for (String email : List.of(one, other)) {
      JsonNode in = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email, AccountFields.CREATE, true), null);
      ids.put(email, in.at("/user/id").asInt());
      tokens.put(email, in.get("token").asText());
      send("POST", Routes.BILLING_CHOOSE, Map.of(Fields.PLAN, "free"), tokens.get(email));
    }
  }

  private final Map<BillingPeriod, String> personal = new HashMap<>();
  private String codeOf;

  @When("сервер робить родині {string} особисті коди")
  public void makes(String email) {
    codeOf = email;
    for (BillingPeriod period : BillingPeriod.values()) {
      EngagementPerks.Code made = perks.code(ids.get(email), Lang.UK, period, Instant.now().plusSeconds(3 * 86_400));
      assertNotNull(made, "the coupons of the letters are in the sandbox (scripts/stripe-setup.mjs)");
      assertTrue(made.code().matches("PK-[2-9A-HJ-NP-Z]{6}"), made.code());
      personal.put(period, made.code());
    }
  }

  @Then("другий раз для неї ті самі коди")
  public void same() {
    personal.forEach((period, code) -> assertEquals(code, perks.code(ids.get(codeOf), Lang.UK, period, Instant.now().plusSeconds(86_400)).code()));
  }

  @Then("код родини {string} для {string} дає {int} %")
  public void gives(String email, String period, int percent) {
    BillingPeriod of = Wire.of(BillingPeriod.class, period);
    assertEquals(percent, ((Number) promoCodes.checkCode(ids.get(email), personal.get(of), of).get(BillingFields.PERCENT)).intValue());
  }

  private static String refusalOf(Runnable what) {
    try {
      what.run();
      return null;
    } catch (HttpError err) {
      return err.getError().getCode();
    }
  }

  @Then("річний код родини {string} для місяця відхилено з {string}")
  public void notMonth(String email, String error) {
    assertEquals(error, refusalOf(() -> promoCodes.checkCode(ids.get(email), personal.get(BillingPeriod.YEAR), BillingPeriod.MONTH)));
  }

  @Then("місячний код родини {string} для року відхилено з {string}")
  public void notYear(String email, String error) {
    assertEquals(error, refusalOf(() -> promoCodes.checkCode(ids.get(email), personal.get(BillingPeriod.MONTH), BillingPeriod.YEAR)));
  }

  @Then("родині {string} ці коди відхилено з {string}")
  public void notOther(String email, String error) {
    personal.forEach((period, code) -> assertEquals(error, refusalOf(() -> promoCodes.checkCode(ids.get(email), code, period))));
  }

  @Then("невідомий код родині {string} відхилено з {string}")
  public void unknown(String email, String error) {
    assertEquals(error, refusalOf(() -> promoCodes.checkCode(ids.get(email), "PK-NONE99", BillingPeriod.YEAR)));
  }

  // ---- The answers -------------------------------------------------------------------------------------------------

  private void answers(String token, String letter, String answer, String comment) throws Exception {
    send("POST", MailRoutes.ANSWER + "?t=" + token, Map.of("letter", letter, "answer", answer, "comment", comment), null);
  }

  private List<JsonNode> answersOf(String email) throws Exception {
    List<JsonNode> out = new ArrayList<>();
    for (JsonNode row : send("GET", MailRoutes.ADMIN_ANSWERS, null, null).get("rows")) if (email.equals(row.get("email").asText())) out.add(row);
    return out;
  }

  @When("родина {string} лише відкриває посилання {string} з листа {string}")
  public void opensLink(String email, String answer, String letter) throws Exception {
    send("GET", MailRoutes.ANSWER + "?t=" + MailTokens.sign(ids.get(email)) + "&letter=" + letter, null, null);
    assertEquals(200, refusedWith);
  }

  @When("родина {string} надсилає відповідь {string} на лист {string} з коментарем {string}")
  public void answer(String email, String answer, String letter, String comment) throws Exception {
    answers(MailTokens.sign(ids.get(email)), letter, answer, comment);
    assertEquals(200, refusedWith);
  }

  @When("родина {string} надсилає відповідь з підробленим посиланням")
  public void forged(String email) throws Exception {
    answers(ids.get(email) + ".AAAAAAAAAAAAAAAAAAAAAA", "day_3", "no_time", "");
  }

  @When("родина {string} надсилає відповідь дня 14 на лист дня 3")
  public void ofAnother(String email) throws Exception {
    answers(MailTokens.sign(ids.get(email)), "day_3", "too_expensive", "");
  }

  @When("родина {string} надсилає коментар, довший за 1000 знаків")
  public void tooLong(String email) throws Exception {
    answers(MailTokens.sign(ids.get(email)), "day_3", "other", "а".repeat(1001));
  }

  @Then("відповідь відхилено")
  public void answerRefused() {
    assertTrue(refusedWith == 400 || refusedWith == 401, String.valueOf(refusedWith));
  }

  @Then("відповідей родини {string} немає")
  public void noAnswers(String email) throws Exception {
    assertEquals(List.of(), answersOf(email));
  }

  @Then("власник бачить відповідь {string} родини {string} на лист {string} з коментарем {string}")
  public void seesAnswer(String answer, String email, String letter, String comment) throws Exception {
    JsonNode row = answersOf(email).get(0);
    assertEquals(List.of(answer, letter, comment), List.of(row.get("answer").asText(), row.get("letter").asText(), row.get("comment").isNull() ? "" : row.get("comment").asText()));
  }

  @Then("власник бачить {int} відповідь родини {string}")
  public void seesCount(int count, String email) throws Exception {
    assertEquals(count, answersOf(email).size());
  }

  @Then("в підсумку листа {string} відповіли {int}, {string} — {int}")
  public void summary(String letter, int answered, String answer, int count) throws Exception {
    for (JsonNode one : send("GET", MailRoutes.ADMIN_ANSWERS + "?letter=" + letter, null, null).get("letters")) {
      if (!letter.equals(one.get("letter").asText())) continue;
      assertEquals(List.of(answered, count), List.of(one.get("answered").asInt(), one.at("/counts/" + answer).asInt()));
      return;
    }
    throw new AssertionError(letter);
  }

  @When("акаунт {string} видалено")
  public void gone(String email) throws Exception {
    send("DELETE", Routes.ADMIN_USERS + "?id=" + ids.get(email), null, null);
    assertEquals(200, refusedWith);
  }

  // ---- admin-mailings.feature --------------------------------------------------------------------------------------

  private static final Map<String, String> KIND = Map.of("звіт", "digest", "залучення", "engagement_0");

  @Given("є лист {string} для {string} від {string}")
  public void letter(String kind, String address, String day) {
    ids.putIfAbsent(address, -1);
    db.update("INSERT INTO wk_mail_log (direction, kind, address, subject, status, created_at) VALUES ('out', ?, ?, ?, 'sent', ?)",
        KIND.get(kind), address, kind + " " + day, Timestamp.from(at(day + " 12:00")));
  }

  @Given("є {int} листів {string} для {string}")
  public void many(int count, String kind, String address) {
    for (int i = 0; i < count; i++) letter(kind, address, "2026-11-27");
  }

  @When("власник фільтрує листи: тип {string}, від {string} до {string}, кому {string}, сторінка {int}")
  public void filters(String kind, String from, String to, String who, int number) throws Exception {
    page = send("GET", MailRoutes.ADMIN_MAIL + "?part=log&kinds=" + KIND.getOrDefault(kind, "") + "&from=" + from + "&to=" + to + "&who=" + who + "&page=" + number, null, null);
    assertEquals(200, refusedWith, page.toString());
  }

  @Then("він бачить листи {string}")
  public void sees(String expected) {
    List<String> subjects = new ArrayList<>();
    page.get("rows").forEach((row) -> subjects.add(row.get("subject").asText()));
    assertEquals(expected, String.join(", ", subjects));
  }

  @Then("він бачить {int} листів із {int}")
  public void seesOf(int rows, int total) {
    assertEquals(rows, page.get("rows").size());
    assertEquals(total, page.get("total").asInt());
  }

  @When("власник відкриває розсилку {string} і шукає {string}")
  public void opens(String mailing, String who) throws Exception {
    page = send("GET", MailRoutes.ADMIN_MAILINGS + "?id=" + mailing + "&who=" + who, null, null);
    assertEquals(200, refusedWith, page.toString());
  }

  @Then("акаунт {string}: {string}")
  public void account(String email, String state) {
    JsonNode row = page.get("rows").get(0);
    assertEquals(email, row.get("email").asText());
    assertEquals(state, row.get("block").isNull() ? "підписаний" : row.get("block").asText());
  }

  @Then("розсилок {string}")
  public void mailings(String expected) throws Exception {
    List<String> got = new ArrayList<>();
    send("GET", MailRoutes.ADMIN_MAILINGS, null, null).get("mailings").forEach((one) -> got.add(one.get("id").asText() + (one.get("soon").asBoolean() ? " скоро" : "")));
    assertEquals(Arrays.asList(expected.split(", ")), got);
  }
}
