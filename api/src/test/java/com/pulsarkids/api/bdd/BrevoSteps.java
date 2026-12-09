package com.pulsarkids.api.bdd;

import com.pulsarkids.api.core.brevo.BrevoTemplates;
import com.pulsarkids.api.model.account.AccountFields;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.env.Vars;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.core.MailTokens;
import com.pulsarkids.api.mail.model.brevo.BrevoAttribute;
import com.pulsarkids.api.mail.service.brevo.BrevoSync;
import com.pulsarkids.api.mail.service.engagement.EngagementProgramme;
import com.pulsarkids.api.mail.service.letters.DemoLetter;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.support.StubPerks;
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
  private com.pulsarkids.api.mail.service.subscriptions.MailSwitches switches;

  @Autowired
  private com.pulsarkids.api.data.account.ParentRepository switchParents;

  @Autowired
  private JdbcTemplate db;

  @Autowired
  private BrevoSync sync;

  @Autowired
  private com.pulsarkids.api.service.demo.DemoService demos;

  @Autowired
  private EngagementProgramme engagementProgramme;

  /** The engagement programme was switched on by the scenario: switched off after it. */
  private boolean programmeOn;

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
  private final AtomicLong ids = new AtomicLong(100);
  private final List<String> calls = new CopyOnWriteArrayList<>();
  /** Addresses whose log of letters was deleted. */
  private final Set<String> forgottenLogs = ConcurrentHashMap.newKeySet();
  /** Addresses on Brevo's blocklist (`emailBlacklisted`). */
  private final Set<String> blocked = ConcurrentHashMap.newKeySet();
  private volatile boolean down;

  @Before("@api")
  public void reset() {
    world = null;
    brevo = null;
    com.pulsarkids.api.support.StubSwitches.clear();
  }

  @After("@api")
  public void end() {
    if (programmeOn) {
      engagementProgramme.switchTo(false, java.time.Instant.now());
      StubPerks.on = false;
      StubPerks.noCodes = false;
      StubPerks.CODES.clear();
      programmeOn = false;
    }
    if (brevo == null && world == null) return;
    for (String each : emails) db.update("DELETE FROM wk_mail_log WHERE address = ?", each);
    for (String each : emails) db.update("DELETE FROM wk_parents WHERE email = ?", each);
    if (brevo != null) brevo.stop(0);
    // Brevo's settings were remembered after the world set its own: ours back first, then the world puts back the ones before it.
    before.forEach(Env::set);
    before.clear();
    if (world != null) world.close();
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
    BrevoTemplates.forgetTemplates();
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
        if (of.contains(list)) in.add(Json.map("email", email, "emailBlacklisted", blocked.contains(email), "listIds", List.copyOf(of), "attributes", contacts.getOrDefault(email, Json.object())));
      });
      reply(exchange, 200, Json.map("contacts", in, "count", in.size()));
    } else if ("POST".equals(method) && "/v3/contacts".equals(path)) {
      String email = body.get("email").asText().toLowerCase();
      ObjectNode attrs = contacts.computeIfAbsent(email, (k) -> Json.object());
      body.path("attributes").fields().forEachRemaining((e) -> attrs.set(e.getKey(), e.getValue()));
      Set<Long> of = member.computeIfAbsent(email, (k) -> new LinkedHashSet<>());
      body.path("listIds").forEach((id) -> of.add(id.asLong()));
      body.path("unlinkListIds").forEach((id) -> of.remove(id.asLong()));
      if (body.path("emailBlacklisted").asBoolean(false)) blocked.add(email);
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
        reply(exchange, 200, Json.map("id", Math.abs(email.hashCode()), "email", email, "listIds", List.copyOf(member.getOrDefault(email, Set.of())), "attributes", contacts.get(email)));
      }
    } else if ("DELETE".equals(method) && path.startsWith("/v3/smtp/log/")) {
      forgottenLogs.add(URLDecoder.decode(path.substring("/v3/smtp/log/".length()), StandardCharsets.UTF_8).toLowerCase());
      reply(exchange, 204, null);
    } else if ("POST".equals(method) && "/v3/events".equals(path)) {
      events.add(body);
      reply(exchange, 204, null);
    } else if ("GET".equals(method) && "/v3/smtp/templates".equals(path)) {
      reply(exchange, 200, Json.map("templates", templates.entrySet().stream().map((e) -> Json.map("id", e.getValue(), "name", e.getKey(), "isActive", true)).toList()));
    } else if ("POST".equals(method) && "/v3/smtp/email".equals(path)) {
      sent.add(body);
      reply(exchange, 201, Json.map("messageId", "<brevo-" + ids.incrementAndGet() + "@smtp-relay.mailin.fr>"));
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
    // A minute later: Brevo is asked again (`MailSwitches.RETRY`).
    switches.forget();
    sync.pass();
  }

  @When("батьки вимикають «Поради й пропозиції» за посиланням з листа")
  public void offersOff() throws Exception {
    world.send("PUT", MailRoutes.SUBSCRIPTIONS + "?" + MailFields.TOKEN + "=" + MailTokens.sign(parent), Map.of(MailFields.OFFERS, false), null);
    assertEquals(200, world.status);
  }

  @When("Brevo повідомляє вебхуком, що {string} відписалася")
  public void unsubscribedInBrevo(String email) throws Exception {
    blocked.add(email.toLowerCase());
    answer = world.send("POST", MailRoutes.BREVO + "?token=" + WEBHOOK_TOKEN, Map.of("event", "unsubscribe", "email", email), null);
    assertEquals(200, world.status, answer.toString());
  }

  @When("Brevo повідомляє вебхуком, що лист демо для {string} повернувся")
  public void bounced(String email) throws Exception {
    // Brevo's id of a letter of its automation: one the journal does not know.
    answer = world.send("POST", MailRoutes.BREVO + "?token=" + WEBHOOK_TOKEN, Map.of("event", "hard_bounce", "email", email, "message-id", "<automation-1@smtp-relay.mailin.fr>"), null);
    assertEquals(200, world.status, answer.toString());
    assertTrue(answer.path("changed").asBoolean(), answer.toString());
  }

  @Then("у журналі листів акаунта лист «Демо почато» не надіслано з причиною {string}")
  public void journalBounced(String why) throws Exception {
    JsonNode demo = demoLine();
    assertEquals("failed", demo.get(MailFields.STATUS).asText(), demo.toString());
    assertEquals(why, demo.get(MailFields.ERROR).asText());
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

  @When("власник відкриває майстер видалення акаунта")
  public void opensErasure() throws Exception {
    answer = world.send("GET", Routes.ADMIN_ERASURE + "?id=" + parent, null, null);
    assertEquals(200, world.status, answer.toString());
  }

  private JsonNode erasureStep(String step) {
    for (JsonNode one : answer.get("steps")) if (step.equals(one.get("step").asText())) return one;
    throw new AssertionError("no step " + step + " in " + answer);
  }

  @Then("у майстрі крок {string} чекає з адресою {string}")
  public void erasureStepPending(String step, String email) {
    JsonNode one = erasureStep(step);
    assertEquals("pending", one.get("status").asText(), one.toString());
    assertEquals(email, one.at("/items/0/email").asText(), one.toString());
  }

  @When("власник виконує в майстрі крок {string}")
  public void runsErasureStep(String step) throws Exception {
    answer = world.send("POST", Routes.ADMIN_ERASURE, Map.of("parentId", parent, "step", step), null);
    assertEquals(200, world.status, answer.toString());
  }

  @Then("крок {string} виконано")
  public void erasureStepDone(String step) {
    assertEquals(step, answer.at("/step/step").asText(), answer.toString());
    assertEquals("done", answer.at("/step/status").asText(), answer.toString());
  }

  @Then("журнал листів Brevo до {string} стерто")
  public void logForgotten(String email) {
    assertTrue(forgottenLogs.contains(email.toLowerCase()), forgottenLogs.toString());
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

  /** The worksheets' window of the site (`website/src/scripts/sheet-gate.ts`): `POST /api/site/leads`. */
  private void leaveForSheets(String email, String lang, boolean news) throws Exception {
    emails.add(email);
    answer = world().send("POST", com.pulsarkids.api.site.SiteRoutes.LEADS, Map.of(Fields.EMAIL, email, Fields.LANG, lang, Fields.NEWS, news), null);
  }

  @When("відвідувач лишає пошту {string} мовою {string}, щоб друкувати аркуші")
  public void sheets(String email, String lang) throws Exception {
    leaveForSheets(email, lang, true);
  }

  @When("відвідувач лишає пошту {string} мовою {string}, щоб друкувати аркуші, і відмічає «Не хочу новин»")
  public void sheetsNoNews(String email, String lang) throws Exception {
    leaveForSheets(email, lang, false);
  }

  @Autowired
  private com.pulsarkids.api.site.service.SheetLeadService sheetLeads;

  /** An address kept by our database before the worksheets' list moved to Brevo (the table as it was). */
  @Given("у старій таблиці аркушів є пошта {string} мовою {string}")
  public void oldSheetLead(String email, String lang) {
    emails.add(email);
    db.execute("CREATE TABLE IF NOT EXISTS wk_sheet_leads (id BIGSERIAL PRIMARY KEY, email TEXT NOT NULL, email_key TEXT NOT NULL UNIQUE, "
        + "lang TEXT, country TEXT, page TEXT, source TEXT, link_code TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now())");
    db.update("INSERT INTO wk_sheet_leads (email, email_key, lang, page) VALUES (?, ?, ?, '/worksheets/')", email, email, lang);
  }

  @When("сервер переносить старі адреси аркушів")
  public void moveOldSheetLeads() {
    assertEquals(1, sheetLeads.moveOld());
  }

  @Then("старої таблиці аркушів більше немає")
  public void oldSheetLeadsGone() {
    assertEquals(Boolean.FALSE, db.queryForObject("SELECT to_regclass('wk_sheet_leads') IS NOT NULL", Boolean.class));
  }

  @Then("сайт відповідає, що все гаразд")
  public void siteOk() {
    assertEquals(200, world.status, answer.toString());
    assertTrue(answer.get(Fields.OK).asBoolean(), answer.toString());
  }

  @Then("демо починається як звичайно")
  public void demoWorks() {
    assertTrue(answer.has(Fields.TOKEN), answer.toString());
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
    java.util.Set<com.pulsarkids.api.mail.model.MailSwitch> on = com.pulsarkids.api.support.StubSwitches.of(switches, switchParents, parent);
    assertFalse(on.contains(com.pulsarkids.api.mail.model.MailSwitch.OFFERS), on.toString());
    assertFalse(on.contains(com.pulsarkids.api.mail.model.MailSwitch.NEWS), on.toString());
  }

  @Then("звіт про дитину лишається увімкненим")
  public void digestStays() {
    assertTrue(com.pulsarkids.api.support.StubSwitches.of(switches, switchParents, parent).contains(com.pulsarkids.api.mail.model.MailSwitch.DIGEST));
  }

  @Then("вебхук відхилено з помилкою {string}")
  public void refusedWith(String code) {
    assertEquals(400, world.status);
    assertEquals(code, answer.path(Fields.ERROR).asText());
  }

  @Then("у журналі листів акаунта лист «Демо почато» надіслано")
  public void journalSent() throws Exception {
    JsonNode demo = demoLine();
    assertEquals("sent", demo.get(MailFields.STATUS).asText(), demo.toString());
  }

  @Then("лист демо не пішов, і в журналі листів видно відмову Brevo")
  public void notHanded() throws Exception {
    JsonNode demo = demoLine();
    assertEquals("failed", demo.get(MailFields.STATUS).asText(), demo.toString());
    assertTrue(demo.get(MailFields.ERROR).asText().contains("brevo_rejected (503)"), demo.toString());
  }

  @Then("у журналі листів акаунта лист «Демо почато» пропущено, бо пошту на сервері вимкнено")
  public void journalSkipped() throws Exception {
    JsonNode demo = demoLine();
    assertEquals("skipped", demo.get(MailFields.STATUS).asText(), demo.toString());
    assertEquals(DemoLetter.SENDING_OFF, demo.get(MailFields.ERROR).asText());
  }

  /** The demo letter in the account's journal of letters («📬 Пошта»): its status and error. */
  private JsonNode demoLine() {
    Map<String, Object> row = db.queryForMap("SELECT status, error FROM wk_mail_log WHERE parent_id = ? AND kind = 'demo' ORDER BY id DESC LIMIT 1", parent);
    return Json.MAPPER.valueToTree(Json.map(MailFields.STATUS, row.get("status"), MailFields.ERROR, row.get("error")));
  }

  @Then("у Brevo не з'являється ні контакту, ні подій")
  public void nothingToBrevo() {
    assertTrue(calls.stream().noneMatch((c) -> c.contains("/v3/contacts") || c.contains("/v3/events")), calls.toString());
    assertNull(answer.get(Fields.ERROR));
  }

  // ---- the engagement programme in Brevo ----

  @Given("програму залучення ввімкнено")
  public void programmeOn() {
    StubPerks.on = true;
    engagementProgramme.switchTo(true, java.time.Instant.now().minus(java.time.Duration.ofDays(30)));
    programmeOn = true;
  }

  @Given("акаунт підтверджено {int} дн. тому, і батьки погодились на поради")
  public void confirmedAgo(int days) {
    db.update("UPDATE wk_parents SET confirmed_at = now() - make_interval(days => ?), created_at = now() - make_interval(days => ?), "
        + "offer_consent_at = now() - make_interval(days => ?), offer_consent_basis = 'signup' WHERE id = ?", days, days, days, parent);
  }

  @When("власник вимикає програму залучення")
  public void programmeOff() {
    engagementProgramme.switchTo(false, java.time.Instant.now());
  }

  @Then("контакт {string} у списку {string}")
  public void inList(String email, String name) {
    Long list = listId(name);
    assertNotNull(list, lists.toString());
    assertTrue(member.getOrDefault(email, Set.of()).contains(list), member.toString());
  }

  @Then("контакт {string} не в жодному списку листів залучення")
  public void outOfProgramme(String email) {
    for (com.pulsarkids.api.mail.model.engagement.EngagementStep step : com.pulsarkids.api.mail.model.engagement.EngagementStep.values()) {
      Long list = listId(com.pulsarkids.api.mail.model.brevo.BrevoList.of(step).getTitle());
      assertTrue(list == null || !member.getOrDefault(email, Set.of()).contains(list), member.toString());
    }
  }

  /** What a letter's automation in Brevo leaves: the contact's status, and the contact out of the engagement lists. */
  @Given("у Brevo статус листів контакту {string} — {string}, і він ні в якому списку залучення")
  public void statusInBrevo(String email, String status) {
    contacts.computeIfAbsent(email, (k) -> Json.object()).put(com.pulsarkids.api.mail.model.brevo.BrevoAttribute.ENGAGEMENT_LETTER_STATUS.name(), status);
    for (com.pulsarkids.api.mail.model.engagement.EngagementStep step : com.pulsarkids.api.mail.model.engagement.EngagementStep.values()) {
      Long list = listId(com.pulsarkids.api.mail.model.brevo.BrevoList.of(step).getTitle());
      if (list != null) member.getOrDefault(email, new java.util.HashSet<>()).remove(list);
    }
  }

  @When("минає ще {int} проходів синхронізації з Brevo")
  public void passes(int count) {
    for (int i = 0; i < count; i++) sync.pass();
  }

  @Then("у журналі листів акаунта {string} лист «Залучення · день 7» не надіслано з причиною {string}")
  public void engagementGivenUp(String email, String why) {
    Map<String, Object> row = db.queryForMap("SELECT l.status, l.error, l.subject FROM wk_mail_log l JOIN wk_parents p ON p.id = l.parent_id WHERE lower(p.email) = lower(?) AND l.kind = 'engagement_7' ORDER BY l.id DESC LIMIT 1", email);
    assertEquals("failed", row.get("status"));
    assertEquals("Залучення · день 7", row.get("subject"));
    assertTrue(String.valueOf(row.get("error")).startsWith(why), String.valueOf(row.get("error")));
  }

  @Then("у журналі листів акаунта {string} лише один такий рядок")
  public void oneGivenUp(String email) {
    assertEquals(1, db.queryForObject("SELECT COUNT(*) FROM wk_mail_log l JOIN wk_parents p ON p.id = l.parent_id WHERE lower(p.email) = lower(?) AND l.kind = 'engagement_7'", Integer.class, email));
  }

  /** What the server's own engagement letters left before Brevo's automations: rows of the journal. */
  @Given("наш сервер до переходу на Brevo вже надіслав {string} листи {string} і {string}")
  public void sentByServer(String email, String first, String second) {
    Integer id = db.queryForObject("SELECT id FROM wk_parents WHERE lower(email) = lower(?)", Integer.class, email);
    for (String day : List.of(first, second)) {
      com.pulsarkids.api.mail.model.engagement.EngagementStep step = com.pulsarkids.api.model.Wire.of(com.pulsarkids.api.mail.model.engagement.EngagementStep.class, day);
      db.update("INSERT INTO wk_mail_log (direction, kind, address, parent_id, subject, status) VALUES ('out', ?, ?, ?, ?, 'sent')",
          step.getKind().wire(), email, id, day);
    }
  }

  @Then("статус листів контакту {string} — {string}")
  public void statusOf(String email, String status) {
    assertEquals(status, contacts.get(email).path(com.pulsarkids.api.mail.model.brevo.BrevoAttribute.ENGAGEMENT_LETTER_STATUS.name()).asText(), contacts.get(email).toString());
  }

  @Then("у контакті {string} заповнено {string}")
  public void filled(String email, String names) {
    ObjectNode attrs = contacts.get(email);
    assertNotNull(attrs, contacts.keySet().toString());
    for (String name : names.split(", ")) {
      assertTrue(attrs.hasNonNull(name) && !attrs.get(name).asText().isBlank(), name + " in " + attrs);
      assertTrue(attributes.contains(name), "attribute " + name + " made in Brevo");
    }
  }

  @Then("у контакті {string} ще немає {string}")
  public void notYet(String email, String names) {
    ObjectNode attrs = contacts.get(email);
    for (String name : names.split(", ")) assertFalse(attrs.hasNonNull(name) && !attrs.get(name).asText().isBlank(), name + " in " + attrs);
  }

  @Then("атрибут MAIL_LANG контакту {string} — {string}")
  public void mailLang(String email, String lang) {
    assertEquals(lang, contacts.get(email).path("MAIL_LANG").asText());
  }

  // ---- subscriptions live in Brevo (mail-subscriptions-brevo.feature) ----

  private static final Map<String, com.pulsarkids.api.mail.model.MailSwitch> KINDS = Map.of("Звіт про дитину", com.pulsarkids.api.mail.model.MailSwitch.DIGEST, "Новини", com.pulsarkids.api.mail.model.MailSwitch.NEWS,
      "Поради й пропозиції", com.pulsarkids.api.mail.model.MailSwitch.OFFERS, "Закриті ігри", com.pulsarkids.api.mail.model.MailSwitch.LOCKED_GAMES);
  private static final Map<String, String> FIELDS = Map.of("Звіт про дитину", MailFields.DIGEST, "Новини", MailFields.MARKETING,
      "Поради й пропозиції", MailFields.OFFERS, "Закриті ігри", MailFields.LOCKED_GAMES);
  private long letter;

  @Autowired
  private com.pulsarkids.api.mail.service.delivery.MailOutbox outbox;

  private void startWith(String email, boolean offers) throws Exception {
    db.update("DELETE FROM wk_parents WHERE email = ?", email);
    demos.forgetCounts();
    emails.add(email);
    answer = world().send("POST", Routes.DEMO_START, Map.of(Fields.EMAIL, email, Fields.LANG, "uk", AccountFields.MAIL_OFFERS, offers), null);
    assertEquals(200, world.status, answer.toString());
    parent = answer.at("/user/id").asInt();
  }

  @When("відвідувач починає демо в Brevo з адресою {string} і погоджується на листи")
  public void startsAgreeing(String email) throws Exception {
    startWith(email, true);
  }

  @When("відвідувач починає демо в Brevo з адресою {string} і відмовляється від листів")
  public void startsRefusing(String email) throws Exception {
    startWith(email, false);
  }

  private static List<String> titles(String list) {
    return List.of(list.replace("«", "").replace("»", "").split(",\\s*"));
  }

  @Then("^контакт \"([^\"]+)\" у списках (.+)$")
  public void inLists(String email, String list) {
    Set<Long> of = member.getOrDefault(email.toLowerCase(), Set.of());
    for (String title : titles(list)) assertTrue(of.contains(listId(title)), title + " " + of);
  }

  @Then("^контакт \"([^\"]+)\" не в списках (.+)$")
  public void notInLists(String email, String list) {
    Set<Long> of = member.getOrDefault(email.toLowerCase(), Set.of());
    for (String title : titles(list)) assertFalse(of.contains(listId(title)), title + " " + of);
  }

  private JsonNode cabinet(String method, Map<String, Object> body) throws Exception {
    return world.send(method, MailRoutes.SUBSCRIPTIONS + "?" + MailFields.TOKEN + "=" + MailTokens.sign(parent), body, null);
  }

  @When("^батьки (вимикають|вмикають) «([^»]+)» в кабінеті$")
  public void switchInCabinet(String how, String title) throws Exception {
    answer = cabinet("PUT", Map.of(FIELDS.get(title), how.equals("вмикають")));
    assertEquals(200, world.status, answer.toString());
  }

  @When("батьки відкривають «Розсилку» в кабінеті")
  public void openCabinet() throws Exception {
    answer = cabinet("GET", null);
  }

  @Then("^кабінет показує «([^»]+)» (?:вимкненими|вимкненим)$")
  public void shownOff(String title) {
    assertEquals(200, world.status, answer.toString());
    assertFalse(answer.path(FIELDS.get(title)).asBoolean(true), answer.toString());
  }

  @Then("кабінет відповідає помилкою {string}")
  public void cabinetError(String code) {
    assertEquals(503, world.status, answer.toString());
    assertEquals(code, answer.path(Fields.ERROR).asText());
  }

  @Given("^в самому Brevo \"([^\"]+)\" прибрали зі списку «([^»]+)», і минуло кілька хвилин$")
  public void removedInBrevo(String email, String title) {
    member.get(email.toLowerCase()).remove(listId(title));
    switches.forget();
  }

  @Given("Brevo перестав відповідати")
  public void brevoStops() {
    down = true;
    switches.forget();
  }

  @When("в черзі є лист новин для цього акаунта і минає прохід відправки")
  public void newsQueued() {
    String email = emails.get(emails.size() - 1);
    letter = outbox.queue(new com.pulsarkids.api.mail.service.delivery.MailOutbox.Letter(com.pulsarkids.api.mail.model.MailKind.MARKETING, parent, email,
        com.pulsarkids.api.model.Lang.UK, "Новини", "Новини", "<p>Новини</p>", null, null, null)).getId();
    outbox.dispatch(Instant.now());
  }

  private String letterStatus() {
    return db.queryForObject("SELECT status FROM wk_mail_outbox WHERE id = ?", String.class, letter);
  }

  @Then("лист новин пропущено")
  public void newsSkipped() {
    assertEquals("skipped", letterStatus());
  }

  @Then("лист новин чекає в черзі")
  public void newsWaits() {
    assertEquals("pending", letterStatus());
    db.update("DELETE FROM wk_mail_outbox WHERE id = ?", letter);
  }

  @Then("згоди на поради в акаунті немає")
  public void noConsent() {
    assertNull(db.queryForObject("SELECT offer_consent_at FROM wk_parents WHERE id = ?", java.sql.Timestamp.class, parent));
  }

  @Then("згоду на поради записано з підставою {string}")
  public void consentWith(String basis) {
    assertEquals(basis, db.queryForObject("SELECT offer_consent_basis FROM wk_parents WHERE id = ?", String.class, parent));
  }

  @When("{string} просить більше не писати за посиланням з листа")
  public void strangerStops(String email) throws Exception {
    emails.add(email);
    answer = world.send("POST", MailRoutes.UNSUBSCRIBE + "?" + MailFields.ADDRESS_PARAM + "=" + java.net.URLEncoder.encode(email, StandardCharsets.UTF_8)
        + "&" + MailFields.SIGNATURE + "=" + MailTokens.signAddress(email), null, null);
    assertEquals(200, world.status, answer.toString());
  }

  @Then("адреса {string} у блок-листі Brevo")
  public void inBlocklist(String email) {
    assertTrue(blocked.contains(email.toLowerCase()), blocked.toString());
  }

  @Then("в нашій базі цієї адреси немає")
  public void notInOurDatabase() {
    String email = emails.get(emails.size() - 1);
    assertEquals(0, db.queryForObject("SELECT count(*) FROM wk_mail_suppressed WHERE address = ?", Integer.class, email));
  }
}
