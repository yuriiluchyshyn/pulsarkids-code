package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.EngagementPerks;
import com.pulsarkids.api.core.Env;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.core.MailTokens;
import com.pulsarkids.api.mail.model.EngagementAction;
import com.pulsarkids.api.mail.model.EngagementStep;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.mail.service.EngagementService;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.BillingPeriod;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.PlanTier;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.MarketingService;
import com.pulsarkids.api.service.Messages;
import com.pulsarkids.api.service.SubscriptionService;
import com.pulsarkids.api.support.StubPerks;
import com.pulsarkids.api.support.TestEnv;
import com.pulsarkids.api.web.Routes;
import com.sun.net.httpserver.HttpServer;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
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
 * `StubPerks` (the @stripe scenario uses the real ones), Resend is a stand-in on this machine, and the journal's moments
 * are moved to the scenario's own clock. Moments are Kyiv's.
 */
public class EngagementSteps {
  private static final ZoneId KYIV = ZoneId.of("Europe/Kyiv");
  private static final DateTimeFormatter AT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
  private static final HttpClient HTTP = HttpClient.newHttpClient();

  @LocalServerPort
  int port;

  @Autowired
  EngagementService engagement;

  @Autowired
  MarketingService settings;

  @Autowired
  Messages messages;

  @Autowired
  SubscriptionService subscriptions;

  @Autowired
  EngagementPerks perks;

  @Autowired
  JdbcTemplate db;

  private final Map<String, Integer> ids = new HashMap<>();
  private final Map<String, String> tokens = new HashMap<>();
  private final Map<String, String> before = new HashMap<>();
  private final List<JsonNode> letters = new java.util.concurrent.CopyOnWriteArrayList<>();
  private HttpServer resend;
  private volatile boolean refusing;
  private Integer refusedWith;
  private JsonNode page;

  @Before(value = "@api and not @stripe", order = 50)
  public void clean() {
    StubPerks.campaign = false;
    StubPerks.CODES.clear();
    StubPerks.TIERS.clear();
  }

  private void begin() throws Exception {
    if (resend != null) return;
    StubPerks.on = true;
    resend = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    resend.createContext("/emails", (exchange) -> {
      JsonNode letter = Json.parse(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
      if (!refusing) letters.add(letter);
      byte[] answer = (refusing ? "{\"message\":\"mailbox is full\"}" : "{\"id\":\"re_test\"}").getBytes(StandardCharsets.UTF_8);
      exchange.sendResponseHeaders(refusing ? 422 : 200, answer.length);
      exchange.getResponseBody().write(answer);
      exchange.close();
    });
    resend.start();
    for (String name : List.of("RESEND_API_KEY", "RESEND_ENDPOINT")) before.put(name, Env.get(name));
    Env.set("RESEND_API_KEY", "re_test_key");
    Env.set("RESEND_ENDPOINT", "http://127.0.0.1:" + resend.getAddress().getPort() + "/emails");
  }

  @After(value = "@api", order = 150)
  public void end() {
    StubPerks.on = false;
    if (resend != null) {
      resend.stop(0);
      resend = null;
      before.forEach(Env::set);
    }
    if (!ids.isEmpty()) {
      db.update("DELETE FROM wk_settings WHERE key = ?", EngagementService.SETTING);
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
    settings.setSetting(EngagementService.SETTING, value);
  }

  @Given("програму залучення ввімкнено {string}")
  public void on(String moment) throws Exception {
    begin();
    setting(true, at(moment));
  }

  @Given("програму залучення не вмикали")
  public void never() throws Exception {
    begin();
    db.update("DELETE FROM wk_settings WHERE key = ?", EngagementService.SETTING);
  }

  @When("програму залучення вимкнено")
  public void off() {
    engagement.switchTo(false, Instant.now());
  }

  @Given("родина {string}: країна {string}, реєстрація {string}")
  public void family(String email, String country, String moment) throws Exception {
    begin();
    JsonNode in = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email, Fields.CREATE, true), null);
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

  @Given("родина {string} зупинена власником")
  public void stopped(String email) {
    db.update("UPDATE wk_parents SET funnel_stopped_at = now() WHERE id = ?", ids.get(email));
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
    engagement.discountsInEu(true);
  }

  @Given("родина {string} ще не грала")
  public void newcomer(String email) {
    assertTrue(ids.containsKey(email));
  }

  @Given("родина {string} виконала {int} завдань")
  public void played(String email, int tasks) {
    String child = "en-child-" + ids.get(email);
    db.update("INSERT INTO wk_children (id, parent_id, name) VALUES (?, ?, 'Оля')", child, ids.get(email));
    db.update("INSERT INTO wk_child_stats (child_id, tasks_completed) VALUES (?, ?) ON CONFLICT (child_id) DO UPDATE SET tasks_completed = EXCLUDED.tasks_completed", child, tasks);
  }

  @Then("останній лист родини {string} — шаблон {string}")
  public void lastTemplate(String email, String template) {
    assertEquals(template, last(email).at("/template/id").asText());
  }

  @Given("пошта не приймає листів")
  public void refuses() {
    refusing = true;
  }

  @When("пошта знову приймає листи")
  public void takes() {
    refusing = false;
  }

  /** The journal writes by the database's clock; the scenario has its own. */
  private void moved(Instant now, Runnable what) {
    Long last = db.queryForObject("SELECT COALESCE(MAX(id), 0) FROM wk_mail_log", Long.class);
    what.run();
    db.update("UPDATE wk_mail_log SET created_at = ? WHERE id > ?", Timestamp.from(now), last);
  }

  @When("настає {string}")
  public void pass(String moment) {
    moved(at(moment), () -> engagement.pass(at(moment)));
  }

  @When("власник {string} дає родині {string} команду {string}")
  public void acts(String moment, String email, String action) {
    act(moment, email, Wire.of(EngagementAction.class, action), null);
  }

  @When("власник {string} надсилає родині {string} лист {string} зараз")
  public void sendsNow(String moment, String email, String step) {
    act(moment, email, EngagementAction.SEND, Wire.of(EngagementStep.class, step));
  }

  private ApiError refusal;

  private void act(String moment, String email, EngagementAction action, EngagementStep step) {
    refusal = null;
    moved(at(moment), () -> {
      try {
        engagement.act(ids.get(email), action, step, at(moment));
      } catch (HttpError err) {
        refusal = err.getError();
      }
    });
  }

  @Then("команду відхилено")
  public void refusedIt() {
    assertEquals(ApiError.ENGAGEMENT_BLOCKED, refusal);
  }

  private JsonNode timeline(String email, Instant now) {
    return Json.MAPPER.valueToTree(engagement.timeline(ids.get(email), now));
  }

  private static String named(String step) {
    return "день " + step.substring(step.indexOf('_') + 1);
  }

  @Then("родина {string} отримала листи {string}")
  public void got(String email, String expected) {
    List<String> got = new ArrayList<>();
    for (JsonNode letter : timeline(email, Instant.now()).get("letters")) {
      if (letter.path("step").isTextual() && "sent".equals(letter.get("status").asText())) got.add(named(letter.get("step").asText()));
    }
    assertEquals(expected, got.isEmpty() ? "жодного" : String.join(", ", got));
  }

  private List<String> planned(String email, String now) {
    List<String> out = new ArrayList<>();
    for (JsonNode one : timeline(email, at(now)).get("planned")) out.add(AT.format(Instant.parse(one.get("at").asText()).atZone(KYIV)));
    return out;
  }

  @Then("листи родини {string} станом на {string} заплановано на {string}")
  public void plannedAll(String email, String now, String expected) {
    assertEquals(expected, String.join(", ", planned(email, now)));
  }

  @Then("перший лист родини {string} станом на {string} заплановано на {string}")
  public void plannedFirst(String email, String now, String expected) {
    assertEquals(expected, planned(email, now).get(0));
  }

  @Then("вечір {string} родини {string} зайнятий")
  public void busy(String moment, String email) {
    assertTrue(engagement.thisEvening(parent(email), at(moment)));
  }

  @Then("вечір {string} родини {string} вільний")
  public void freeEvening(String moment, String email) {
    assertFalse(engagement.thisEvening(parent(email), at(moment)));
  }

  @Autowired
  com.pulsarkids.api.data.repo.ParentRepository parents;

  private com.pulsarkids.api.data.entity.Parent parent(String email) {
    return parents.findById(ids.get(email)).orElseThrow();
  }

  private JsonNode last(String email) {
    return letters.stream().filter((one) -> email.equals(one.at("/to/0").asText())).reduce((a, b) -> b).orElseThrow();
  }

  @Then("останній лист родини {string} містить {string}")
  public void lastHas(String email, String text) {
    // A letter keeps «−30 %» together with a non-breaking space; the specification writes a plain one.
    assertTrue(last(email).at("/template/variables").toString().replace('\u00a0', ' ').contains(text), last(email).toString());
  }

  @Then("останній лист родини {string} не містить {string}")
  public void lastHasNot(String email, String text) {
    assertFalse(last(email).toString().contains(text), last(email).toString());
  }

  @Then("останній лист родини {string} має відписку одним кліком")
  public void lastHasUnsubscribe(String email) {
    assertTrue(last(email).at("/headers/List-Unsubscribe").asText().contains("kind=offers"));
    assertTrue(last(email).at("/template/variables/MANAGE_URL").asText().contains("/parent/mail?t="));
  }

  private static final java.nio.file.Path TEMPLATES = java.nio.file.Path.of("../pulsar-kids-mail-templates/resend");

  @Then("шаблон {string} містить {string}")
  public void templateHas(String file, String text) throws Exception {
    assertTrue(java.nio.file.Files.readString(TEMPLATES.resolve(file)).replace('\u00a0', ' ').contains(text), file);
  }

  @Then("шаблони програми — рівно: день 0 і дні 1, 3, 7, 14 у двох варіантах")
  public void templatesAre() throws Exception {
    List<String> wanted = new ArrayList<>(List.of("zero"));
    for (String day : List.of("one", "three", "seven", "fourteen")) for (String wording : List.of("new", "played")) wanted.add(day + "-" + wording);
    List<String> names = wanted.stream().flatMap((name) -> java.util.Arrays.stream(Lang.values()).map((lang) -> "engagement-day-" + name + "." + lang.wire() + ".html")).sorted().toList();
    try (var files = java.nio.file.Files.list(TEMPLATES)) {
      assertEquals(names, files.map((f) -> f.getFileName().toString()).filter((f) -> f.startsWith("engagement")).sorted().toList());
    }
  }

  /** Every word the letters can say: their texts and the fixed words of their templates (pulsar-kids-mail-templates/resend/engagement-day-*). */
  private List<String> words() {
    List<String> out = new ArrayList<>();
    for (MailText text : MailText.values()) {
      if (!text.name().startsWith("ENGAGEMENT")) continue;
      for (String key : text.keys()) for (Lang lang : Lang.values()) out.add(messages.text(key, lang, "1").toLowerCase());
    }
    try (var files = java.nio.file.Files.list(java.nio.file.Path.of("../pulsar-kids-mail-templates/resend"))) {
      for (var file : files.filter((f) -> f.getFileName().toString().startsWith("engagement-day-")).toList()) {
        out.add(java.nio.file.Files.readString(file).replaceAll("<[^>]+>", " ").toLowerCase());
      }
    } catch (java.io.IOException err) {
      throw new IllegalStateException(err);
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

  @Then("таймлайн родини {string} показує лист {string} з помилкою")
  public void failed(String email, String step) {
    JsonNode letter = timeline(email, Instant.now()).get("letters").get(0);
    assertEquals(step, named(letter.get("step").asText()));
    assertEquals("failed", letter.get("status").asText());
    assertTrue(letter.get("error").asText().contains("mailbox is full"));
  }

  @Then("таймлайн родини {string} каже {string}")
  public void says(String email, String reason) {
    assertEquals(reason, timeline(email, Instant.now()).get("block").asText());
  }

  // ---- The code in Stripe ------------------------------------------------------------------------------------------

  @Given("родини {string} і {string} на Безкоштовному")
  public void free(String one, String other) throws Exception {
    for (String email : List.of(one, other)) {
      JsonNode in = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email, Fields.CREATE, true), null);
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
    assertEquals(percent, ((Number) subscriptions.checkCode(ids.get(email), personal.get(of), of).get(Fields.PERCENT)).intValue());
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
    assertEquals(error, refusalOf(() -> subscriptions.checkCode(ids.get(email), personal.get(BillingPeriod.YEAR), BillingPeriod.MONTH)));
  }

  @Then("місячний код родини {string} для року відхилено з {string}")
  public void notYear(String email, String error) {
    assertEquals(error, refusalOf(() -> subscriptions.checkCode(ids.get(email), personal.get(BillingPeriod.MONTH), BillingPeriod.YEAR)));
  }

  @Then("родині {string} ці коди відхилено з {string}")
  public void notOther(String email, String error) {
    personal.forEach((period, code) -> assertEquals(error, refusalOf(() -> subscriptions.checkCode(ids.get(email), code, period))));
  }

  @Then("невідомий код родині {string} відхилено з {string}")
  public void unknown(String email, String error) {
    assertEquals(error, refusalOf(() -> subscriptions.checkCode(ids.get(email), "PK-NONE99", BillingPeriod.YEAR)));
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

  @Then("в підсумку листа {string} надіслано {int}, відповіли {int}, {string} — {int}")
  public void summary(String letter, int sent, int answered, String answer, int count) throws Exception {
    for (JsonNode one : send("GET", MailRoutes.ADMIN_ANSWERS + "?letter=" + letter, null, null).get("letters")) {
      if (!letter.equals(one.get("letter").asText())) continue;
      assertEquals(List.of(sent, answered, count), List.of(one.get("sent").asInt(), one.get("answered").asInt(), one.at("/counts/" + answer).asInt()));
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
