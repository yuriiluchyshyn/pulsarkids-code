package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.core.Env;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Vars;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.core.MailTokens;
import com.pulsarkids.api.mail.model.BrevoAttribute;
import com.pulsarkids.api.mail.service.BrevoSync;
import com.pulsarkids.api.mail.service.DemoLetter;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.web.Routes;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicLong;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;

/** `brevo-letters.feature`: the families as Brevo contacts, against a stand-in Brevo that keeps what it is told. */
public class BrevoSteps {
  private static final String FAMILIES = "Усі родини";
  private static final String OFFERS = "Поради й пропозиції";
  private static final String WEBHOOK_TOKEN = "brevo-hook-secret";
  private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("yyyy-MM-dd").withZone(ZoneOffset.UTC);
  private static final Pattern CONTACT = Pattern.compile("^/v3/contacts/([^/?]+)$");
  private static final Pattern LIST_CONTACTS = Pattern.compile("^/v3/contacts/lists/(\\d+)/contacts$");
  private static final Pattern ATTRIBUTE = Pattern.compile("^/v3/contacts/attributes/normal/([^/?]+)$");

  @LocalServerPort
  private int port;

  @Autowired
  private JdbcTemplate db;

  @Autowired
  private BrevoSync sync;

  @Autowired
  private com.pulsarkids.api.service.DemoService demos;

  private LegalWorld world;
  private HttpServer brevo;
  private final Map<String, String> before = new HashMap<>();
  private final List<String> emails = new ArrayList<>();
  private JsonNode answer;
  private int parent;

  /** What the stand-in Brevo holds. */
  private final Set<String> attributes = ConcurrentHashMap.newKeySet();
  private final Map<Long, String> folders = new ConcurrentHashMap<>();
  private final Map<Long, String> lists = new ConcurrentHashMap<>();
  private final Map<String, ObjectNode> contacts = new ConcurrentHashMap<>();
  private final Map<String, Set<Long>> member = new ConcurrentHashMap<>();
  private final List<JsonNode> events = new CopyOnWriteArrayList<>();
  private final List<JsonNode> sent = new CopyOnWriteArrayList<>();
  private final Map<String, Long> templates = new ConcurrentHashMap<>();
  private final Map<String, ArrayNode> history = new ConcurrentHashMap<>();
  private final AtomicLong ids = new AtomicLong(100);
  private final List<String> calls = new CopyOnWriteArrayList<>();
  private volatile boolean down;

  @Before("@api")
  public void reset() {
    world = null;
    brevo = null;
  }

  @After("@api")
  public void end() {
    if (brevo == null && world == null) return;
    for (String each : emails) db.update("DELETE FROM wk_mail_log WHERE address = ?", each);
    for (String each : emails) db.update("DELETE FROM wk_parents WHERE email = ?", each);
    if (brevo != null) brevo.stop(0);
    if (world != null) world.close();
    before.forEach(Env::set);
    before.clear();
    sync.forget();
  }

  private LegalWorld world() throws Exception {
    if (world == null) {
      world = new LegalWorld(db, port);
      remember(Vars.MAIL_SENDING);
      Env.set(Vars.MAIL_SENDING, "on");
    }
    return world;
  }

  private void remember(String name) {
    if (!before.containsKey(name)) before.put(name, Env.get(name));
  }

  private void startBrevo(boolean on) throws Exception {
    world();
    sync.forget();
    brevo = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    brevo.createContext("/v3", this::serve);
    brevo.start();
    for (String name : List.of(Vars.BREVO_API_KEY, Vars.BREVO_SYNC, Vars.BREVO_ENDPOINT, Vars.BREVO_WEBHOOK_TOKEN)) remember(name);
    Env.set(Vars.BREVO_API_KEY, "xkeysib-test");
    Env.set(Vars.BREVO_SYNC, on ? "on" : "off");
    Env.set(Vars.BREVO_ENDPOINT, "http://127.0.0.1:" + brevo.getAddress().getPort() + "/v3");
    Env.set(Vars.BREVO_WEBHOOK_TOKEN, WEBHOOK_TOKEN);
  }

  // ---- the stand-in Brevo ----

  private void serve(HttpExchange exchange) throws IOException {
    String method = exchange.getRequestMethod();
    String path = exchange.getRequestURI().getPath();
    String query = exchange.getRequestURI().getRawQuery();
    String text = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
    JsonNode body = text.isBlank() ? Json.object() : Json.parse(text);
    calls.add(method + " " + path);
    if (down) {
      reply(exchange, 503, Json.map("message", "down for maintenance"));
      return;
    }
    Matcher m;
    if ("GET".equals(method) && "/v3/contacts/attributes".equals(path)) {
      reply(exchange, 200, Json.map("attributes", attributes.stream().map((n) -> Json.map("name", n)).toList()));
    } else if ("POST".equals(method) && (m = ATTRIBUTE.matcher(path)).matches()) {
      attributes.add(m.group(1));
      reply(exchange, 201, null);
    } else if ("GET".equals(method) && "/v3/contacts/folders".equals(path)) {
      reply(exchange, 200, Json.map("folders", folders.entrySet().stream().map((e) -> Json.map("id", e.getKey(), "name", e.getValue())).toList()));
    } else if ("POST".equals(method) && "/v3/contacts/folders".equals(path)) {
      long id = ids.incrementAndGet();
      folders.put(id, body.get("name").asText());
      reply(exchange, 201, Json.map("id", id));
    } else if ("GET".equals(method) && "/v3/contacts/lists".equals(path)) {
      reply(exchange, 200, Json.map("lists", lists.entrySet().stream().map((e) -> Json.map("id", e.getKey(), "name", e.getValue())).toList()));
    } else if ("POST".equals(method) && "/v3/contacts/lists".equals(path)) {
      long id = ids.incrementAndGet();
      lists.put(id, body.get("name").asText());
      reply(exchange, 201, Json.map("id", id));
    } else if ("GET".equals(method) && (m = LIST_CONTACTS.matcher(path)).matches()) {
      long list = Long.parseLong(m.group(1));
      List<Object> in = new ArrayList<>();
      member.forEach((email, of) -> {
        if (of.contains(list)) in.add(Json.map("email", email));
      });
      reply(exchange, 200, Json.map("contacts", in, "count", in.size()));
    } else if ("POST".equals(method) && "/v3/contacts".equals(path)) {
      String email = body.get("email").asText().toLowerCase();
      ObjectNode attrs = contacts.computeIfAbsent(email, (k) -> Json.object());
      body.path("attributes").fields().forEachRemaining((e) -> attrs.set(e.getKey(), e.getValue()));
      Set<Long> of = member.computeIfAbsent(email, (k) -> new LinkedHashSet<>());
      body.path("listIds").forEach((id) -> of.add(id.asLong()));
      body.path("unlinkListIds").forEach((id) -> of.remove(id.asLong()));
      reply(exchange, 204, null);
    } else if ((m = CONTACT.matcher(path)).matches()) {
      String email = URLDecoder.decode(m.group(1), StandardCharsets.UTF_8).toLowerCase();
      if (!contacts.containsKey(email)) {
        reply(exchange, 404, Json.map("message", "Contact does not exist"));
      } else if ("DELETE".equals(method)) {
        contacts.remove(email);
        member.remove(email);
        reply(exchange, 204, null);
      } else {
        reply(exchange, 200, Json.map("id", Math.abs(email.hashCode()), "email", email));
      }
    } else if ("POST".equals(method) && "/v3/events".equals(path)) {
      events.add(body);
      reply(exchange, 204, null);
    } else if ("GET".equals(method) && "/v3/smtp/templates".equals(path)) {
      reply(exchange, 200, Json.map("templates", templates.entrySet().stream().map((e) -> Json.map("id", e.getValue(), "name", e.getKey(), "isActive", true)).toList()));
    } else if ("POST".equals(method) && "/v3/smtp/email".equals(path)) {
      sent.add(body);
      reply(exchange, 201, Json.map("messageId", "<brevo-" + ids.incrementAndGet() + "@smtp-relay.mailin.fr>"));
    } else if ("GET".equals(method) && "/v3/smtp/statistics/events".equals(path)) {
      String email = query == null ? "" : URLDecoder.decode(query.replaceAll(".*email=([^&]*).*", "$1"), StandardCharsets.UTF_8);
      reply(exchange, 200, Json.map("events", history.getOrDefault(email, Json.array())));
    } else {
      reply(exchange, 404, Json.map("message", "no route " + method + " " + path));
    }
  }

  private static void reply(HttpExchange exchange, int status, Object body) throws IOException {
    if (body == null) {
      exchange.sendResponseHeaders(status, -1);
    } else {
      byte[] bytes = Json.write(body).getBytes(StandardCharsets.UTF_8);
      exchange.getResponseHeaders().add("Content-Type", "application/json");
      exchange.sendResponseHeaders(status, bytes.length);
      exchange.getResponseBody().write(bytes);
    }
    exchange.close();
  }

  private Long listId(String title) {
    return lists.entrySet().stream().filter((e) -> e.getValue().equals(title)).map(Map.Entry::getKey).findFirst().orElse(null);
  }

  // ---- steps ----

  @Given("синхронізацію з Brevo увімкнено")
  public void brevoOn() throws Exception {
    startBrevo(true);
  }

  @Given("синхронізацію з Brevo увімкнено, а в Brevo ще немає ні атрибутів, ні списків")
  public void brevoEmpty() throws Exception {
    startBrevo(true);
    assertTrue(attributes.isEmpty() && lists.isEmpty());
  }

  @Given("синхронізацію з Brevo увімкнено, а Brevo відповідає помилкою")
  public void brevoDown() throws Exception {
    startBrevo(true);
    down = true;
  }

  @Given("синхронізацію з Brevo вимкнено")
  public void brevoOff() throws Exception {
    startBrevo(false);
  }

  @Given("відправку листів на сервері вимкнено")
  public void sendingOff() throws Exception {
    startBrevo(true);
    Env.set(Vars.MAIL_SENDING, "off");
  }

  @Given("у Brevo є шаблон {string}")
  public void hasTemplate(String name) {
    templates.put(name, ids.incrementAndGet());
  }

  @Given("Brevo доставив і відкрито лист «Ви почали демо» для {string}")
  public void delivered(String email) {
    ArrayNode all = Json.array();
    String id = "<brevo-history@smtp-relay.mailin.fr>";
    for (String event : List.of("opened", "delivered", "requests")) {
      all.addObject().put("event", event).put("date", Instant.now().toString()).put("subject", "Ви почали демо").put("messageId", id).put("email", email);
    }
    history.put(email, all);
  }

  private void startDemo(String email, String lang) throws Exception {
    db.update("DELETE FROM wk_parents WHERE email = ?", email);
    demos.forgetCounts();
    emails.add(email);
    answer = world().send("POST", Routes.DEMO_START, Map.of(Fields.EMAIL, email, Fields.LANG, lang), null);
    assertEquals(200, world.status, answer.toString());
    parent = answer.at("/user/id").asInt();
  }

  @When("відвідувач починає демо в Brevo з адресою {string} мовою {string}")
  public void startsDemo(String email, String lang) throws Exception {
    startDemo(email, lang);
  }

  @Given("демо почали в Brevo з адресою {string}")
  public void begun(String email) throws Exception {
    startDemo(email, "uk");
  }

  @When("акаунт підтверджують")
  public void confirm() {
    db.update("UPDATE wk_parents SET confirmed_at = now() WHERE id = ?", parent);
  }

  @When("минає прохід синхронізації з Brevo")
  public void pass() {
    sync.pass();
  }

  @When("Brevo знову працює і минає прохід синхронізації з Brevo")
  public void backAndPass() {
    down = false;
    sync.pass();
  }

  @When("батьки вимикають «Поради й пропозиції» за посиланням з листа")
  public void offersOff() throws Exception {
    world.send("PUT", MailRoutes.SUBSCRIPTIONS + "?" + MailFields.TOKEN + "=" + MailTokens.sign(parent), Map.of(MailFields.OFFERS, false), null);
    assertEquals(200, world.status);
  }

  @When("Brevo повідомляє вебхуком, що {string} відписалася")
  public void unsubscribedInBrevo(String email) throws Exception {
    answer = world.send("POST", MailRoutes.BREVO + "?token=" + WEBHOOK_TOKEN, Map.of("event", "unsubscribe", "email", email), null);
    assertEquals(200, world.status, answer.toString());
  }

  @When("хтось надсилає вебхук Brevo без правильного секрету")
  public void forgedWebhook() throws Exception {
    startBrevo(true);
    answer = world.send("POST", MailRoutes.BREVO + "?token=guess", Map.of("event", "unsubscribe", "email", "anyone@example.com"), null);
  }

  @When("акаунт видаляють")
  public void deleteAccount() throws Exception {
    world.send("DELETE", Routes.ADMIN_USERS + "?id=" + parent, null, null);
    assertEquals(200, world.status);
  }

  @When("власник відкриває блок «Листи» акаунта")
  public void opensLetters() throws Exception {
    answer = timeline();
  }

  private JsonNode timeline() throws Exception {
    return world.send("GET", MailRoutes.ADMIN_ENGAGEMENT + "?" + MailFields.PARENT_ID + "=" + parent, null, null);
  }

  @Then("у Brevo є контакт {string}")
  public void hasContact(String email) {
    assertTrue(contacts.containsKey(email), contacts.keySet().toString());
  }

  @Then("у Brevo немає контакту {string}")
  public void noContact(String email) {
    assertFalse(contacts.containsKey(email));
  }

  @Then("його атрибути: LANG = {string}, ACCOUNT = {string}, PLAYED = false")
  public void attributesAre(String lang, String account) {
    ObjectNode attrs = contacts.get(emails.get(emails.size() - 1));
    assertEquals(lang, attrs.get(BrevoAttribute.LANG.name()).asText());
    assertEquals(account, attrs.get(BrevoAttribute.ACCOUNT.name()).asText());
    assertFalse(attrs.get(BrevoAttribute.PLAYED.name()).asBoolean());
  }

  @Then("атрибут DEMO_UNTIL — дата через 7 днів, а DEMO_URL — кнопка входу в демо")
  public void demoAttributes() {
    ObjectNode attrs = contacts.get(emails.get(emails.size() - 1));
    Instant created = db.queryForObject("SELECT created_at FROM wk_parents WHERE id = ?", java.sql.Timestamp.class, parent).toInstant();
    assertEquals(DAY.format(created.plus(java.time.Duration.ofDays(7))), attrs.get(BrevoAttribute.DEMO_UNTIL.name()).asText());
    assertTrue(attrs.get(BrevoAttribute.DEMO_URL.name()).asText().contains(Routes.DEMO_RESUME), attrs.toString());
  }

  @Then("контакт у списках «Усі родини», «Поради й пропозиції», «Новини», «Звіт про дитину»")
  public void inAllLists() {
    Set<Long> of = member.get(emails.get(emails.size() - 1));
    for (String title : List.of(FAMILIES, OFFERS, "Новини", "Звіт про дитину")) assertTrue(of.contains(listId(title)), title);
  }

  @Then("Brevo отримав подію {string}")
  public void gotEvent(String name) {
    String email = emails.get(emails.size() - 1);
    assertTrue(events.stream().anyMatch((e) -> name.equals(e.path("event_name").asText()) && email.equals(e.at("/identifiers/email_id").asText())), events.toString());
  }

  @Then("у Brevo є атрибути LANG, COUNTRY, ACCOUNT, PLAN, CREATED_AT, CONFIRMED_AT, DEMO_UNTIL, DEMO_URL, PLAYED")
  public void hasAttributes() {
    for (BrevoAttribute one : BrevoAttribute.values()) assertTrue(attributes.contains(one.name()), one.name());
  }

  @Then("у Brevo є тека {string} зі списками «Усі родини», «Поради й пропозиції», «Новини», «Звіт про дитину»")
  public void hasLists(String folder) {
    assertTrue(folders.containsValue(folder));
    for (String title : List.of(FAMILIES, OFFERS, "Новини", "Звіт про дитину")) assertNotNull(listId(title), title);
  }

  @Then("атрибут ACCOUNT контакту {string} — {string}, а DEMO_URL порожній")
  public void confirmedContact(String email, String account) {
    ObjectNode attrs = contacts.get(email);
    assertEquals(account, attrs.get(BrevoAttribute.ACCOUNT.name()).asText());
    assertEquals("", attrs.get(BrevoAttribute.DEMO_URL.name()).asText());
  }

  @Then("демо починається як звичайно")
  public void demoWorks() {
    assertTrue(answer.has(Fields.TOKEN), answer.toString());
  }

  @Then("у блоці «Листи» акаунта видно помилку Brevo")
  public void failureShown() throws Exception {
    JsonNode line = timeline();
    assertTrue(line.at("/brevo/failure/error").asText().contains("brevo_rejected (503)"), line.toString());
  }

  @Then("у блоці «Листи» акаунта помилки Brevo вже немає")
  public void failureGone() throws Exception {
    JsonNode line = timeline();
    assertTrue(line.at("/brevo/failure").isNull() || line.at("/brevo/failure").isMissingNode(), line.toString());
  }

  @Then("контакт {string} виходить зі списку «Поради й пропозиції»")
  public void leftOffers(String email) {
    assertFalse(member.get(email).contains(listId(OFFERS)));
  }

  @Then("лишається у списку «Усі родини»")
  public void staysInFamilies() {
    assertTrue(member.get(emails.get(emails.size() - 1)).contains(listId(FAMILIES)));
  }

  @Then("в акаунті вимкнено «Поради й пропозиції» і «Новини»")
  public void switchedOff() {
    Map<String, Object> row = db.queryForMap("SELECT offer_emails, marketing_emails FROM wk_parents WHERE id = ?", parent);
    assertEquals(false, row.get("offer_emails"));
    assertEquals(false, row.get("marketing_emails"));
  }

  @Then("звіт про дитину лишається увімкненим")
  public void digestStays() {
    assertEquals(true, db.queryForObject("SELECT digest_emails FROM wk_parents WHERE id = ?", Boolean.class, parent));
  }

  @Then("вебхук відхилено з помилкою {string}")
  public void refusedWith(String code) {
    assertEquals(400, world.status);
    assertEquals(code, answer.path(Fields.ERROR).asText());
  }

  @Then("Brevo надсилає {string} шаблон {string} з кнопкою входу в демо")
  public void brevoSent(String email, String template) {
    JsonNode letter = sent.stream().filter((l) -> email.equals(l.at("/to/0/email").asText())).findFirst().orElse(null);
    assertNotNull(letter, sent.toString());
    assertEquals(templates.get(template).longValue(), letter.get("templateId").asLong());
    assertTrue(letter.at("/params/CABINET_URL").asText().contains(Routes.DEMO_RESUME), letter.toString());
  }

  @Then("через Resend лист демо не йде")
  public void notByResend() {
    assertTrue(world.letters.stream().noneMatch((l) -> l.at("/template/id").asText().startsWith("demo-started")), world.letters.toString());
  }

  @Then("у блоці «Листи» акаунта лист «Демо почато» надіслано")
  public void journalSent() throws Exception {
    JsonNode demo = demoLine();
    assertEquals("sent", demo.get(MailFields.STATUS).asText(), demo.toString());
  }

  @Then("лист демо йде через Resend шаблоном {string}")
  public void byResend(String template) {
    assertTrue(world.letters.stream().anyMatch((l) -> template.equals(l.at("/template/id").asText())), world.letters.toString());
    assertTrue(sent.isEmpty());
  }

  @Then("у блоці є лист Brevo «Ви почали демо» зі станом {string}")
  public void historyShown(String state) {
    JsonNode letters = answer.at("/brevo/history");
    assertEquals(1, letters.size(), answer.toString());
    assertEquals("Ви почали демо", letters.get(0).get(MailFields.SUBJECT).asText());
    assertEquals(state, letters.get(0).get(MailFields.STATE).asText());
  }

  @Then("є посилання на контакт у Brevo")
  public void contactLink() {
    assertTrue(answer.at("/brevo/contact").asText().startsWith("https://app.brevo.com/contact/index/"), answer.toString());
  }

  @Then("у блоці «Листи» акаунта лист «Демо почато» пропущено, бо пошту на сервері вимкнено")
  public void journalSkipped() throws Exception {
    JsonNode demo = demoLine();
    assertEquals("skipped", demo.get(MailFields.STATUS).asText(), demo.toString());
    assertEquals(DemoLetter.SENDING_OFF, demo.get(MailFields.ERROR).asText());
  }

  private JsonNode demoLine() throws Exception {
    JsonNode line = timeline();
    for (JsonNode one : line.get(MailFields.LETTERS)) if ("demo".equals(one.get(MailFields.KIND).asText())) return one;
    throw new AssertionError("no demo letter in " + line);
  }

  @Then("у Brevo нічого не надсилається")
  public void nothingToBrevo() {
    assertTrue(calls.isEmpty(), calls.toString());
    assertNull(answer.get(Fields.ERROR));
  }
}
