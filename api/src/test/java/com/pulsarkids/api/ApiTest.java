package com.pulsarkids.api;
import com.pulsarkids.api.http.Headers;
import com.pulsarkids.api.http.Requests;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Auth0Users;
import com.pulsarkids.api.core.Env;
import com.pulsarkids.api.core.FeedbackRules;
import com.pulsarkids.api.core.GeoIp;
import com.pulsarkids.api.core.Json;
import com.sun.net.httpserver.HttpServer;
import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.annotation.DirtiesContext;

/**
 * The whole service over HTTP, against a real PostgreSQL started for the test
 * (never the production database) and stand-ins for Google Speech and Resend.
 * The tests are one story told in order: an account, its children, their play
 * time, the owner's side.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@DirtiesContext
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class ApiTest {
  private static final String ADMIN_KEY = "test-admin-key";
  /** Visitors' addresses and the countries `GeoIp` answers for them (documentation ranges, RFC 5737). */
  private static final String PL_ADDRESS = "198.51.100.48";
  private static final String UA_ADDRESS = "203.0.113.7";
  private static final String US_ADDRESS = "192.0.2.1";
  private static final String WEBHOOK_SECRET = "whsec_test_secret";
  private static final String LIVE_WEBHOOK_SECRET = "whsec_live_e2e";
  private static final String INBOUND_SECRET = "whsec_" + Base64.getEncoder().encodeToString("inbound-secret-for-tests".getBytes(StandardCharsets.UTF_8));
  private static final HttpClient HTTP = HttpClient.newHttpClient();

  private static EmbeddedPostgres postgres;
  private static HttpServer outside;
  /** What was asked of Google Speech and of Resend. */
  private static final List<JsonNode> spoken = new CopyOnWriteArrayList<>();
  private static final List<JsonNode> mailed = new CopyOnWriteArrayList<>();

  private static String parentToken;
  private static String childToken;
  private static long parentId;

  @LocalServerPort
  int port;

  @BeforeAll
  static void start() throws Exception {
    postgres = EmbeddedPostgres.builder().start();
    outside = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    outside.createContext("/tts", (exchange) -> {
      spoken.add(Json.MAPPER.readTree(exchange.getRequestBody()));
      byte[] answer = "{\"audioContent\":\"TVAz\"}".getBytes(StandardCharsets.UTF_8);
      exchange.sendResponseHeaders(200, answer.length);
      exchange.getResponseBody().write(answer);
      exchange.close();
    });
    outside.createContext("/mail", (exchange) -> {
      mailed.add(Json.MAPPER.readTree(exchange.getRequestBody()));
      byte[] answer = "{\"id\":\"1\"}".getBytes(StandardCharsets.UTF_8);
      exchange.sendResponseHeaders(200, answer.length);
      exchange.getResponseBody().write(answer);
      exchange.close();
    });
    outside.createContext("/receiving", (exchange) -> {
      String id = exchange.getRequestURI().getPath().replaceFirst(".*/", "");
      byte[] answer = ("{\"object\":\"email\",\"id\":\"" + id + "\",\"from\":\"mama@example.com\",\"to\":[\"hello@pulsarkids.com\"],"
          + "\"subject\":\"Питання про звіт\",\"text\":\"Дякуємо за звіт! А можна щодня?\",\"html\":\"<p>Дякуємо</p>\","
          + "\"headers\":{\"from\":\"Mama <Mama@Example.com>\"},\"attachments\":[{\"id\":\"a1\",\"filename\":\"photo.jpg\",\"content_type\":\"image/jpeg\",\"size\":1200}]}")
          .getBytes(StandardCharsets.UTF_8);
      exchange.sendResponseHeaders(200, answer.length);
      exchange.getResponseBody().write(answer);
      exchange.close();
    });
    outside.start();
    String there = "http://127.0.0.1:" + outside.getAddress().getPort();

    Env.set("DATABASE_URL", "postgres://postgres:postgres@localhost:" + postgres.getPort() + "/postgres");
    Env.set("JWT_SECRET", "test-secret");
    Env.set("ADMIN_KEY", ADMIN_KEY);
    Env.set("VITE_AUTH0_DOMAIN", "");
    Env.set("VITE_AUTH0_CLIENT_ID", "");
    Env.set("GOOGLE_TTS_ENDPOINT", there + "/tts");
    Env.set("RESEND_ENDPOINT", there + "/mail");
    Env.set("RESEND_API_KEY", "re_test");
    Env.set("RESEND_RECEIVING_ENDPOINT", there + "/receiving");
    Env.set("RESEND_INBOUND_SECRET", INBOUND_SECRET);
    Env.set("FEEDBACK_TO", "owner@example.com");
    Env.set("FEEDBACK_FROM", "");
    Env.set("PARENTS_URL", "");
    Env.set("STRIPE_WEBHOOK_SECRET", WEBHOOK_SECRET);
    GeoIp.fix(Map.of(PL_ADDRESS, "PL", UA_ADDRESS, "UA", US_ADDRESS, "US"));
  }

  @AfterAll
  static void stop() throws Exception {
    GeoIp.fix(null);
    outside.stop(0);
    // The database goes with the JVM (its own shutdown hook): @AfterAll runs before @DirtiesContext stops the service,
    // whose schedulers would go on asking a database that is gone.
  }

  private record Answer(int status, JsonNode body, HttpResponse<String> raw) {
    String text(String field) {
      return body.path(field).asText(null);
    }
  }

  private Answer call(String method, String path, Object body, String... headers) throws Exception {
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path));
    request.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body instanceof String s ? s : Json.write(body)));
    if (body != null) request.header("Content-Type", "application/json");
    for (int i = 0; i < headers.length; i += 2) request.header(headers[i], headers[i + 1]);
    HttpResponse<String> res = HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString());
    return new Answer(res.statusCode(), res.body().isEmpty() ? Json.object() : Json.parse(res.body()), res);
  }

  private Answer asParent(String method, String path, Object body) throws Exception {
    return call(method, path, body, "Authorization", "Bearer " + parentToken);
  }

  private Answer asAdmin(String method, String path, Object body) throws Exception {
    return call(method, path, body, "x-admin-key", ADMIN_KEY);
  }

  private static JsonNode json(String text) {
    return Json.parse(text.replace('\'', '"'));
  }

  @Test
  @Order(2)
  void theGamesEventsAreTakenQuietlyWhateverIsSent() throws Exception {
    // Without GA_MEASUREMENT_ID and GA_API_SECRET nothing leaves; the game is answered all the same, and never with a refusal.
    String events = "{'client':'3f2b6c1e-8a4d-4f7b-9c2e-1a2b3c4d5e6f','session':'1800000000','events':[{'name':'world_open','params':{'trial':0}}]}".replace('\'', '"');
    assertEquals(204, call("POST", "/api/events", events).status());
    assertEquals(204, call("POST", "/api/events", "not json").status());
    assertEquals(204, call("POST", "/api/events", null).status());
  }

  @Test
  @Order(1)
  void healthAnswersAndTellsWhatIsOffered() throws Exception {
    Answer health = call("GET", "/api/health", null, "x-forwarded-for", PL_ADDRESS);
    assertEquals(200, health.status());
    assertTrue(health.body().get("ok").asBoolean());
    assertEquals("PL", health.text("country"));
    assertEquals(json("{'langs':{'site':null,'game':null},'games':{'hidden':[],'soon':[],'opens':{}},'galaxies':{'hidden':[],'soon':[],'opens':{}}}"), health.body().get("availability"));
    assertEquals("no-store", health.raw().headers().firstValue("Cache-Control").orElse(""));
    assertTrue(call("GET", "/api/health", null).body().get("country").isNull());

    // A refusal is a code for the client's logic and a text for the person, in the language asked for.
    assertEquals(json("{'error':'not_found','message':'Nothing was found at this address.'}"), call("GET", "/api/nothing-here", null).body());
    assertEquals("За цією адресою нічого немає.", call("GET", "/api/nothing-here", null, "Accept-Language", "uk").text("message"));
    assertEquals("Pod tym adresem nic nie ma.", call("GET", "/api/nothing-here", null, "Accept-Language", "pl-PL,pl;q=0.9,en;q=0.8").text("message"));
    // A browser of a language we do not speak is answered in the first of its list that we do, else in English.
    assertEquals("Сеанс завершився. Увійдіть ще раз.", call("GET", "/api/state", null, "Accept-Language", "de-DE,de;q=0.9,uk;q=0.8").text("message"));
    assertEquals("Your session has ended. Please sign in again.", call("GET", "/api/state", null, "Accept-Language", "de").text("message"));
    Answer wrong = call("DELETE", "/api/health", null);
    assertEquals(405, wrong.status());
    assertEquals("method_not_allowed", wrong.text("error"));
    Answer unreadable = call("POST", "/api/auth/login", "{not json", "Accept-Language", "pl");
    assertEquals(400, unreadable.status());
    assertEquals(json("{'error':'invalid_json','message':'Nie udało się odczytać żądania.'}"), unreadable.body());
  }

  @Test
  @Order(2)
  void aParentSignsInOnlyAfterSayingTheAccountIsNew() throws Exception {
    assertEquals("invalid_email", call("POST", "/api/auth/login", Map.of("email", "nobody")).text("error"));

    Answer unknown = call("POST", "/api/auth/login", Map.of("email", " Mama.Test+kids@Gamil.com "));
    assertEquals(404, unknown.status());
    assertEquals("account_not_found", unknown.text("error"));
    assertEquals("mama.test+kids@gamil.com", unknown.text("email"));
    assertEquals("mama.test+kids@gmail.com", unknown.text("suggestion"));
    assertFalse(unknown.body().get("suggestionExists").asBoolean());

    Answer created = call("POST", "/api/auth/login", json("{'email':'Mama.Test+kids@gmail.com','create':true,'source':{'source':'Instagram','medium':'social','link':'insta-bio'}}"));
    assertEquals(200, created.status());
    assertTrue(created.body().get("created").asBoolean());
    assertEquals("mama.test+kids@gmail.com", created.body().at("/user/email").asText());
    parentToken = created.text("token");
    parentId = created.body().at("/user/id").asLong();

    // Another spelling of the same mailbox is the same account.
    Answer again = call("POST", "/api/auth/login", Map.of("email", "mamatest@googlemail.com"));
    assertEquals(200, again.status());
    assertFalse(again.body().get("created").asBoolean());
    assertEquals(parentId, again.body().at("/user/id").asLong());
    assertTrue(call("POST", "/api/auth/login", Map.of("email", "mamatest@gamil.com")).body().get("suggestionExists").asBoolean());
  }

  private static final String SAVE = """
      {'state': {
        'activeChildId': 'kid-1', 'parentLang': 'pl',
        'children': [
          { 'id': 'kid-1',
            'profile': { 'name': 'Марко', 'nickname': 'Marko_Speed', 'pin': '1234', 'gender': 'boy', 'birthYear': 2019 },
            'themeId': 'lego', 'artifacts': 12, 'tasksCompleted': 30, 'hintsSurfaced': 2,
            'progress': { 'math:add': 4, 'math:add#plays': 7, 'bad-key': 3 },
            'treasures': ['world:lego:b1', 'tip:hub', 'tip:hub'],
            'milestones': [{ 'id': 'm1', 'amount': 50, 'reward': 'Морозиво' }, { 'id': 'm2', 'amount': 100, 'reward': 'Зоопарк' }],
            'settings': { 'soundOn': false, 'currency': 'PLN', 'currencyChosen': true, 'gameLang': 'pl', 'voiceLang': 'xx',
                          'hiddenGames': ['math:shop', 5], 'voice': { 'hints': false },
                          'timeControl': { 'sessionDurationMinutes': 20, 'cooldownMinutes': 30, 'maxDailyMinutes': 0 } } },
          { 'id': 'kid-2', 'profile': { 'name': 'Оля' } }
        ] } }""";

  @Test
  @Order(3)
  void theSaveIsTakenApartAndPutTogetherAgain() throws Exception {
    assertEquals(401, call("GET", "/api/state", null).status());
    Answer empty = asParent("GET", "/api/state", null);
    assertEquals(json("{'children':[],'activeChildId':null,'parentLang':null,'childWizardOff':false,'planOfferOff':false,'logins':2}"), empty.body().get("state"));
    assertFalse(empty.body().at("/features/cloudTts").asBoolean());
    assertEquals("invalid_state", asParent("PUT", "/api/state", Map.of("state", List.of())).text("error"));

    Answer saved = asParent("PUT", "/api/state", json(SAVE));
    assertEquals(200, saved.status(), saved.body().toString());
    assertTrue(saved.text("updatedAt").matches("\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d:\\d\\d\\.\\d{3}Z"));

    JsonNode state = asParent("GET", "/api/state", null).body().get("state");
    assertEquals("kid-1", state.get("activeChildId").asText());
    assertEquals("pl", state.get("parentLang").asText());
    JsonNode marko = state.at("/children/0");
    assertEquals(
        json("{'name':'Марко','nickname':'marko_speed','pin':'1234','email':'','password':'','birthYear':2019,'gender':'boy'}"),
        marko.get("profile"));
    assertEquals("lego", marko.get("themeId").asText());
    assertEquals(12, marko.get("artifacts").asInt());
    assertEquals(json("{'math:add':4,'math:add#plays':7}"), marko.get("progress"));
    assertEquals(List.of("tip:hub", "world:lego:b1"), sorted(marko.get("treasures")));
    assertEquals(json("[{'id':'m1','amount':50,'reward':'Морозиво'},{'id':'m2','amount':100,'reward':'Зоопарк'}]"), marko.get("milestones"));
    JsonNode settings = marko.get("settings");
    assertFalse(settings.get("soundOn").asBoolean());
    assertTrue(settings.get("voiceOn").asBoolean());
    assertEquals("PLN", settings.get("currency").asText());
    assertTrue(settings.get("currencyChosen").asBoolean());
    assertEquals("pl", settings.get("gameLang").asText());
    assertTrue(settings.get("voiceLang").isNull(), "a language that is not ours is no choice");
    assertEquals(json("['math:shop']"), settings.get("hiddenGames"));
    assertEquals(json("{'hints':false}"), settings.get("voice"));
    assertEquals(json("{'sessionDurationMinutes':20,'cooldownMinutes':30,'maxDailyMinutes':0}"), settings.get("timeControl"));
    // A child who has never played: today, a full tank.
    assertTrue(marko.at("/screenTime/dayKey").asText().matches("\\d{4}-\\d\\d-\\d\\d"));
    ((com.fasterxml.jackson.databind.node.ObjectNode) marko.get("screenTime")).remove("dayKey");
    assertEquals(json("{'minutesUsedToday':0,'sessionElapsedMs':0,'sessionStartedAt':null,'cooldownUntil':null,'restedMs':0,'lastSessionEndedAt':null}"), marko.get("screenTime"));

    JsonNode olia = state.at("/children/1");
    assertEquals(json("{'name':'Оля','nickname':'','pin':'','email':'','password':'','gender':'girl'}"), olia.get("profile"));
    assertTrue(olia.get("themeId").isNull());
    assertFalse(olia.get("settings").has("currencyChosen"));
    assertEquals(json("{'sessionDurationMinutes':15,'cooldownMinutes':45,'maxDailyMinutes':60}"), olia.at("/settings/timeControl"));
  }

  private static List<String> sorted(JsonNode array) {
    List<String> out = new ArrayList<>();
    array.forEach((node) -> out.add(node.asText()));
    return out.stream().sorted().toList();
  }

  @Test
  @Order(4)
  void aChildSignsInByNicknameAndPin() throws Exception {
    assertFalse(asParent("GET", "/api/nickname?nick=MARKO_speed", null).body().isEmpty());
    assertTrue(asParent("GET", "/api/nickname?nick=marko_speed", null).body().get("available").asBoolean(), "the account's own nickname is not taken for it");
    assertEquals("invalid_nickname", asParent("GET", "/api/nickname?nick=a", null).text("error"));
    assertEquals("Нікнейм — це 3–12 латинських літер, цифр або підкреслень.", call("GET", "/api/nickname?nick=a", null, "Authorization", "Bearer " + parentToken, "Accept-Language", "uk").text("message"));

    // Another account sees the nickname as taken.
    String other = call("POST", "/api/auth/login", json("{'email':'tato@example.com','create':true}")).text("token");
    assertFalse(call("GET", "/api/nickname?nick=marko_speed", null, "Authorization", "Bearer " + other).body().get("available").asBoolean());

    assertEquals("invalid_credentials", call("POST", "/api/auth/child-login", Map.of("identifier", " ")).text("error"));
    assertEquals(404, call("POST", "/api/auth/child-login", Map.of("identifier", "nobody", "pin", "1")).status());
    Answer badPin = call("POST", "/api/auth/child-login", Map.of("identifier", "marko_speed", "pin", "0000"));
    assertEquals(401, badPin.status());
    assertEquals("invalid_pin", badPin.text("error"));

    Answer in = call("POST", "/api/auth/child-login", Map.of("identifier", " Marko_Speed ", "pin", "1234"));
    assertEquals(200, in.status());
    assertEquals("kid-1", in.text("childId"));
    assertEquals(parentId, in.body().at("/user/id").asLong());
    childToken = in.text("token");

    // The parent opens a child's game without the PIN; a child's token cannot, nor can another account.
    assertEquals("kid-2", asParent("POST", "/api/auth/child-login", Map.of("childId", "kid-2")).text("childId"));
    assertEquals(401, call("POST", "/api/auth/child-login", Map.of("childId", "kid-2"), "Authorization", "Bearer " + childToken).status());
    assertEquals(404, call("POST", "/api/auth/child-login", Map.of("childId", "kid-2"), "Authorization", "Bearer " + other).status());
  }

  @Test
  @Order(5)
  void quickAccessIsRememberedPerDevice() throws Exception {
    String phone = "phone-1111-aaaa";
    String tablet = "tablet-2222-bbbb";
    String child = "Bearer " + childToken;
    // Nothing answered yet anywhere.
    assertTrue(call("GET", "/api/quick-access?device=" + phone + "&audience=kid", null, "Authorization", child).body().get("choice").isNull());

    // The child adds the game on the phone: the tablet is still to be asked.
    assertEquals(200, call("PUT", "/api/quick-access", Map.of("device", phone, "audience", "kid", "choice", "added"), "Authorization", child).status());
    assertEquals("added", call("GET", "/api/quick-access?device=" + phone + "&audience=kid", null, "Authorization", child).text("choice"));
    assertTrue(call("GET", "/api/quick-access?device=" + tablet + "&audience=kid", null, "Authorization", child).body().get("choice").isNull());
    call("PUT", "/api/quick-access", Map.of("device", tablet, "audience", "kid", "choice", "declined"), "Authorization", child);
    assertEquals("declined", call("GET", "/api/quick-access?device=" + tablet + "&audience=kid", null, "Authorization", child).text("choice"));

    // The parent sees the child's answers by the child's id, and the cabinet's own apart from them.
    assertEquals("added", asParent("GET", "/api/quick-access?device=" + phone + "&audience=kid&childId=kid-1", null).text("choice"));
    assertTrue(asParent("GET", "/api/quick-access?device=" + phone + "&audience=parent", null).body().get("choice").isNull());
    assertEquals(200, asParent("PUT", "/api/quick-access", Map.of("device", phone, "audience", "parent", "choice", "added")).status());
    assertEquals("added", asParent("GET", "/api/quick-access?device=" + phone + "&audience=parent", null).text("choice"));

    // A child cannot speak for the cabinet, a stranger not for someone else's child, and the answer must be one of ours.
    assertEquals(401, call("PUT", "/api/quick-access", Map.of("device", phone, "audience", "parent", "choice", "added"), "Authorization", child).status());
    String other = call("POST", "/api/auth/login", Map.of("email", "tato@example.com")).text("token");
    assertEquals(404, call("GET", "/api/quick-access?device=" + phone + "&audience=kid&childId=kid-1", null, "Authorization", "Bearer " + other).status());
    assertEquals(400, call("PUT", "/api/quick-access", Map.of("device", phone, "audience", "kid", "choice", "maybe"), "Authorization", child).status());
    assertEquals(400, call("PUT", "/api/quick-access", Map.of("device", "x", "audience", "kid", "choice", "added"), "Authorization", child).status());
    assertEquals(401, call("GET", "/api/quick-access?device=" + phone + "&audience=kid", null).status());
  }

  @Test
  @Order(5)
  void aSaveCannotTakeAChildOfAnotherAccount() throws Exception {
    String other = call("POST", "/api/auth/login", Map.of("email", "tato@example.com")).text("token");
    // The stranger knows the child's id (ids are made by browsers) and names it in a save of their own.
    Answer theft = call("PUT", "/api/state", json("""
        {'state': {'activeChildId': 'kid-1', 'children': [
          { 'id': 'their-own', 'profile': { 'name': 'Свій' } },
          { 'id': 'kid-1', 'profile': { 'name': 'Чужий', 'nickname': 'marko_speed', 'pin': '0000' }, 'progress': {}, 'treasures': [] } ] } }"""),
        "Authorization", "Bearer " + other, "Accept-Language", "uk");
    assertEquals(409, theft.status());
    assertEquals("child_id_taken", theft.text("error"));
    assertEquals("Цей профіль належить іншому акаунту, тож його не збережено.", theft.text("message"));

    // Nothing of that save was kept — not even the stranger's own child…
    assertEquals(0, call("GET", "/api/state", null, "Authorization", "Bearer " + other).body().at("/state/children").size());
    // …and the child is where it was, with its name, its PIN and its progress.
    JsonNode marko = asParent("GET", "/api/state", null).body().at("/state/children/0");
    assertEquals("Марко", marko.at("/profile/name").asText());
    assertEquals("1234", marko.at("/profile/pin").asText());
    assertEquals(json("{'math:add':4,'math:add#plays':7}"), marko.get("progress"));
    assertEquals(401, call("POST", "/api/auth/child-login", Map.of("identifier", "marko_speed", "pin", "0000")).status());
    assertEquals(200, call("POST", "/api/auth/child-login", Map.of("identifier", "marko_speed", "pin", "1234")).status());
    // The stranger cannot reach the child's play time either.
    assertEquals(404, call("POST", "/api/v1/session/reset", Map.of("child_profile_id", "kid-1"), "Authorization", "Bearer " + other).status());

    // A child without a name is called «friend» in the language of the request.
    call("PUT", "/api/state", json("{'state':{'children':[{'id':'nameless'}]}}"), "Authorization", "Bearer " + other, "Accept-Language", "pl");
    assertEquals("Przyjacielu", call("GET", "/api/state", null, "Authorization", "Bearer " + other).body().at("/state/children/0/profile/name").asText());
    call("PUT", "/api/state", json("{'state':{'children':[]}}"), "Authorization", "Bearer " + other);
  }

  @Test
  @Order(5)
  void aSaveFromAnOlderCopyChangesNothing() throws Exception {
    String bearer = "Bearer " + call("POST", "/api/auth/login", Map.of("email", "tato@example.com")).text("token");
    long loaded = call("GET", "/api/state", null, "Authorization", bearer).body().get("version").asLong();

    // The child's game saves its progress from the copy it loaded: taken, the version moves on.
    Answer played = call("PUT", "/api/state", json(
        "{'version':" + loaded + ",'state':{'children':[{'id':'v-kid','profile':{'name':'Ліна'},'tasksCompleted':104,'progress':{'math:add':4}}]}}"),
        "Authorization", bearer);
    assertEquals(200, played.status(), played.body().toString());
    long next = played.body().get("version").asLong();
    assertEquals(loaded + 1, next);

    // A copy loaded before that save (no progress yet), saved whole with the version it was loaded at:
    // refused whole, with the server's version, and the progress is as the child left it.
    Answer stale = call("PUT", "/api/state", json(
        "{'version':" + loaded + ",'state':{'children':[{'id':'v-kid','profile':{'name':'Ліна'},'tasksCompleted':0,'progress':{}}]}}"),
        "Authorization", bearer, "Accept-Language", "uk");
    assertEquals(409, stale.status());
    assertEquals("state_conflict", stale.text("error"));
    assertEquals(next, stale.body().get("version").asLong());
    Answer now = call("GET", "/api/state", null, "Authorization", bearer);
    assertEquals(104, now.body().at("/state/children/0/tasksCompleted").asInt());
    assertEquals(json("{'math:add':4}"), now.body().at("/state/children/0/progress"));
    assertEquals(next, now.body().get("version").asLong());

    // A game older than the versions (none sent) is taken as before, and moves the version too.
    Answer old = call("PUT", "/api/state", json("{'state':{'children':[]}}"), "Authorization", bearer);
    assertEquals(200, old.status());
    assertEquals(next + 1, old.body().get("version").asLong());
  }

  @Test
  @Order(6)
  void theServerCountsPlayTime() throws Exception {
    Answer started = call("POST", "/api/v1/session/start", Map.of("tz_offset_min", -180), "Authorization", "Bearer " + childToken);
    assertEquals(200, started.status(), started.body().toString());
    assertEquals("kid-1", started.text("child_profile_id"));
    assertEquals(20 * 60, started.body().get("remaining_time_seconds").asInt());
    assertTrue(started.body().get("daily_remaining_seconds").isNull(), "no daily cap");
    assertFalse(started.body().get("in_cooldown").asBoolean());
    assertTrue(started.body().get("screen_time").get("dayKey").asText().matches("\\d{4}-\\d\\d-\\d\\d"));

    Answer beat = call("PUT", "/api/v1/session/heartbeat", Map.of("tz_offset_min", -180, "end", "pause"), "Authorization", "Bearer " + childToken);
    assertEquals(200, beat.status());
    assertFalse(beat.body().get("depleted").asBoolean());

    // A child's token acts on its own profile only, and cannot refill the tank.
    assertEquals("parent_only", call("POST", "/api/v1/session/reset", Map.of(), "Authorization", "Bearer " + childToken).text("error"));
    assertEquals("invalid_child_profile_id", asParent("POST", "/api/v1/session/reset", Map.of()).text("error"));
    assertEquals(404, asParent("POST", "/api/v1/session/start", Map.of("child_profile_id", "someone-else")).status());
    Answer reset = asParent("POST", "/api/v1/session/reset", Map.of("child_profile_id", "kid-2", "tz_offset_min", 0));
    assertEquals(15 * 60, reset.body().get("remaining_time_seconds").asInt());
    assertEquals(60 * 60, reset.body().get("daily_remaining_seconds").asInt());

    // A child who has not played today is not shown the minutes of the day they last played.
    try (var conn = postgres.getPostgresDatabase().getConnection(); var statement = conn.createStatement()) {
      statement.executeUpdate("UPDATE wk_screen_time SET day_key = '2020-01-01', minutes_used_today = 55, session_elapsed_ms = 120000, cooldown_until = 1 WHERE child_id = 'kid-2'");
    }
    JsonNode stale = asParent("GET", "/api/state?tz_offset_min=-180", null).body().at("/state/children/1/screenTime");
    assertEquals(0, stale.get("minutesUsedToday").asInt(), stale.toString());
    assertEquals(0, stale.get("sessionElapsedMs").asInt());
    assertTrue(stale.get("cooldownUntil").isNull());
    assertTrue(stale.get("dayKey").asText().startsWith("202") && !stale.get("dayKey").asText().equals("2020-01-01"));

    // A save never touches what the server has counted.
    asParent("PUT", "/api/state", json(SAVE));
    assertFalse(asParent("GET", "/api/state", null).body().at("/state/children/0/screenTime/dayKey").asText().isEmpty());
  }

  @Test
  @Order(7)
  void aSaveReplacesTheListsAndDropsTheChildrenItNoLongerNames() throws Exception {
    Answer saved = asParent("PUT", "/api/state", json("""
        {'state': {'activeChildId': 'kid-1', 'children': [
          { 'id': 'kid-1', 'profile': { 'name': 'Марко', 'nickname': 'marko_speed', 'pin': '1234' },
            'progress': { 'math:add': 5 }, 'treasures': ['tip:hub'], 'milestones': [] } ] } }"""));
    assertEquals(200, saved.status(), saved.body().toString());
    JsonNode state = asParent("GET", "/api/state", null).body().get("state");
    assertEquals(1, state.get("children").size());
    assertEquals("pl", state.get("parentLang").asText(), "a language not sent stays as it was");
    assertEquals(json("{'math:add':5}"), state.at("/children/0/progress"));
    assertEquals(json("['tip:hub']"), state.at("/children/0/treasures"));
    assertEquals(0, state.at("/children/0/milestones").size());
  }

  @Test
  @Order(8)
  void theOwnerSeesTheAccounts() throws Exception {
    assertEquals(401, call("GET", "/api/admin/users", null).status());
    assertEquals("invalid_admin_key", call("GET", "/api/admin/users", null, "x-admin-key", "wrong-admin-key").text("error"));

    JsonNode accounts = asAdmin("GET", "/api/admin/users", null).body().get("accounts");
    assertEquals(2, accounts.size());
    JsonNode mama = accounts.get(0).get("id").asLong() == parentId ? accounts.get(0) : accounts.get(1);
    assertEquals(json("{'source':'instagram','medium':'social','campaign':null,'link':'insta-bio'}"), mama.get("signup"));
    assertFalse(mama.get("duplicateMailbox").asBoolean());
    assertTrue(mama.get("createdAt").asText().endsWith("Z"));
    // Mama's game loaded and saved its state earlier: she is online, and her last visit is known; no child plays a level now.
    assertTrue(mama.get("online").asBoolean());
    assertTrue(mama.get("lastSeenAt").asText().endsWith("Z"));
    assertFalse(mama.get("playing").asBoolean());
    assertFalse(mama.at("/children/0/playing").asBoolean());
    assertEquals("marko_speed", mama.at("/children/0/nickname").asText());
    assertEquals(json("{'math:add':5}"), mama.at("/children/0/progress"));
    assertTrue(mama.at("/children/0/birthYear").isNull());

    assertEquals(5, asAdmin("GET", "/api/admin/users?part=settings", null).body().at("/settings/demoMinutes").asInt());
    Answer tooLong = asAdmin("PUT", "/api/admin/users?part=settings", Map.of("demoMinutes", 99));
    assertEquals("invalid_demo_minutes", tooLong.text("error"));
    assertEquals("The trial game lasts a whole number of minutes, from 1 to 60.", tooLong.text("message"), "the limits in a text are the rule's own");
    assertEquals(8, asAdmin("PUT", "/api/admin/users?part=settings", Map.of("demoMinutes", 8)).body().at("/settings/demoMinutes").asInt());

    // The paid mode is off until the owner switches it on; the switch reaches the game through /api/health, the site through /api/site/visitor.
    assertFalse(call("GET", "/api/health", null).body().at("/features/paid").asBoolean());
    assertFalse(call("GET", "/api/site/visitor", null).body().get("paid").asBoolean());
    assertEquals("invalid_enabled", asAdmin("PUT", "/api/admin/users?part=settings", Map.of("paidMode", "yes")).text("error"));
    assertTrue(asAdmin("PUT", "/api/admin/users?part=settings", Map.of("paidMode", true)).body().at("/settings/paidMode").asBoolean());
    assertTrue(call("GET", "/api/health", null).body().at("/features/paid").asBoolean());
    assertTrue(call("GET", "/api/site/visitor", null).body().get("paid").asBoolean());
    assertEquals(8, asAdmin("GET", "/api/admin/users?part=settings", null).body().at("/settings/demoMinutes").asInt(), "the switch leaves the rest alone");
    assertFalse(asAdmin("PUT", "/api/admin/users?part=settings", Map.of("paidMode", false)).body().at("/settings/paidMode").asBoolean());
    // Without STRIPE_SECRET_KEY billing is off, and says so; the owner's side only.
    assertFalse(asAdmin("GET", "/api/admin/billing", null).body().get("configured").asBoolean());
    assertEquals(401, call("GET", "/api/admin/billing", null).status());
    assertEquals("billing_off", call("GET", "/api/billing/plans", null).text("error"));
    assertEquals("billing_off", call("GET", "/api/site/plans", null).text("error"));
    // Paying is a signed-in parent's business, and it is off without Stripe.
    assertEquals(401, call("POST", "/api/billing/checkout", Map.of("plan", "pulsar_family_pro", "period", "year", "children", 2)).status());
    assertEquals("billing_off", asParent("POST", "/api/billing/checkout", Map.of("plan", "pulsar_family_pro", "period", "year", "children", 2)).text("error"));
    // The consent of the payment form: a parent's alone, and off with the rest of paying.
    Map<String, Object> consent = Map.of("session", "cs_test_a1B2c3D4e5F6g7H8", "terms", "2026-11-02", "consent", true);
    assertEquals(401, call("POST", "/api/billing/checkout/consent", consent).status());
    assertEquals("billing_off", asParent("POST", "/api/billing/checkout/consent", consent).text("error"));

    // The plan of the account: nothing chosen yet, nothing asked while the paid mode is off.
    JsonNode me = asParent("GET", "/api/billing/me", null).body();
    assertFalse(me.get("paidMode").asBoolean());
    assertEquals("none", me.get("access").asText());
    assertFalse(me.get("mustChoose").asBoolean());
    assertEquals("billing_off", asParent("POST", "/api/billing/choose", Map.of("plan", "free")).text("error"));
    // Plans live in Stripe alone: with the switch on but no Stripe, nothing of paying holds — no
    // plan to choose, no limit. What the plans do is checked against the sandbox (`paying…` tests below).
    asAdmin("PUT", "/api/admin/users?part=settings", Map.of("paidMode", true));
    assertEquals(json("{'paidMode':false,'access':'none','mustChoose':false,'plan':null,'gift':null}"), asParent("GET", "/api/billing/me", null).body());
    assertEquals("billing_off", asParent("POST", "/api/billing/choose", Map.of("plan", "free")).text("error"));
    assertTrue(asParent("GET", "/api/state", null).body().at("/limits/children").isNull(), "no Stripe — no limit");
    asAdmin("PUT", "/api/admin/users?part=settings", Map.of("paidMode", false));
    // The paid mode off: every part of paying is off.
    assertEquals(json("{'paidMode':false,'access':'none','mustChoose':false,'plan':null,'gift':null}"), asParent("GET", "/api/billing/me", null).body());
    for (String[] off : new String[][] {{"POST", "/api/billing/choose"}, {"PUT", "/api/billing/subscription"}, {"POST", "/api/billing/portal"}, {"POST", "/api/billing/children"}, {"POST", "/api/billing/children/preview"}, {"GET", "/api/billing/details"}, {"POST", "/api/billing/checkout"}, {"GET", "/api/billing/plans"}})
      assertEquals("billing_off", asParent(off[0], off[1], off[0].equals("GET") ? null : Map.of("plan", "free", "children", 3)).text("error"), off[0] + " " + off[1]);
    // A child's session has no say in the plan.
    assertEquals("parent_only", call("GET", "/api/billing/me", null, "Authorization", "Bearer " + childToken).text("error"));
    assertEquals("unknown_part", asAdmin("GET", "/api/admin/users?part=nonsense", null).text("error"));
  }

  @Test
  @Order(9)
  void arrivalsByTheOwnersLinksAreCounted() throws Exception {
    Answer made = asAdmin("POST", "/api/admin/users?part=links", Map.of("name", "Інстаграм, біо", "mode", "demo"));
    assertEquals(200, made.status(), made.body().toString());
    assertEquals("instahram-bio", made.body().at("/links/0/code").asText());
    assertEquals("code_taken", asAdmin("POST", "/api/admin/users?part=links", Map.of("name", "x", "mode", "site", "code", "instahram-bio")).text("error"));

    // The site is counted only by a link that exists, at its own address; the trial game always, at the game's.
    assertEquals(json("{'ok':true}"), call("POST", "/api/site/visits", Map.of("link", "no-such-link")).body());
    assertFalse(call("POST", "/api/health", Map.of("mode", "site", "link", "instahram-bio")).body().has("visit"), "the game's address does not count the site");
    Answer arrival = call("POST", "/api/health", Map.of("mode", "demo", "link", "instahram-bio", "lang", "uk", "referrer", "l.instagram.com"),
        "user-agent", "Mozilla/5.0 (iPhone) Mobile", "x-forwarded-for", UA_ADDRESS + ", 10.0.0.1");
    assertEquals(8, arrival.body().get("demoMinutes").asInt());
    long visit = arrival.body().get("visit").asLong();
    assertEquals(403, call("PUT", "/api/health", Map.of("visit", visit, "token", "forged", "event", "cta")).status());
    assertEquals("invalid_event", call("PUT", "/api/health", Map.of("visit", visit, "token", arrival.text("token"), "event", "won")).text("error"));
    assertEquals(200, call("PUT", "/api/health", Map.of("visit", visit, "token", arrival.text("token"), "event", "cta")).status());

    // A worksheet address: refused when it is not one, kept once per mailbox, a robot's field keeps nothing.
    assertEquals("invalid_email", call("POST", "/api/site/leads", Map.of("email", "not-an-address")).text("error"));
    assertEquals(json("{'ok':true}"), call("POST", "/api/site/leads", Map.of("email", "Mom.Sheets@Gmail.com", "lang", "en", "page", "/worksheets/", "link", "instahram-bio")).body());
    call("POST", "/api/site/leads", Map.of("email", "momsheets@gmail.com", "page", "/uk/worksheets/"));
    call("POST", "/api/site/leads", Map.of("email", "robot@example.com", "trap", "x"));
    JsonNode leads = asAdmin("GET", "/api/admin/users?part=leads", null).body().get("leads");
    assertEquals(1, leads.size());
    assertEquals("/worksheets/", leads.at("/0/page").asText());
    assertEquals("instahram-bio", leads.at("/0/link").asText());
    assertEquals(401, call("GET", "/api/admin/users?part=leads", null).status());

    JsonNode page = asAdmin("GET", "/api/admin/users?part=links&days=0", null).body();
    JsonNode link = page.at("/links/0");
    assertEquals(1, link.get("visits").asInt());
    assertEquals(1, link.get("visitors").asInt());
    assertEquals(1, link.get("demos").asInt());
    assertEquals(1, link.get("cta").asInt());
    assertEquals(0, link.get("expired").asInt());
    assertNotNull(link.get("lastVisitAt").asText(null));
    JsonNode seen = page.at("/visits/0");
    assertEquals("instahram-bio", seen.get("link").asText());
    assertEquals("Інстаграм, біо", seen.get("linkName").asText());
    assertEquals("UA", seen.get("country").asText());
    assertEquals("mobile", seen.get("device").asText());
    assertEquals(10, seen.get("visitor").asText().length());
    assertFalse(seen.get("ctaAt").isNull());
    assertTrue(seen.get("expiredAt").isNull());

    int id = link.get("id").asInt();
    assertEquals("Біо", asAdmin("PUT", "/api/admin/users?part=links", Map.of("id", id, "name", " Біо ")).body().at("/links/0/name").asText());
    JsonNode after = asAdmin("DELETE", "/api/admin/users?part=links&days=7&id=" + id, null).body();
    assertEquals(0, after.get("links").size());
    assertEquals(1, after.get("visits").size(), "the visits a link brought stay");
    assertTrue(after.at("/visits/0/linkName").isNull());
  }

  @Test
  @Order(10)
  void whatIsOfferedDependsOnTheCountry() throws Exception {
    Answer kept = asAdmin("PUT", "/api/admin/users?part=availability", json("""
        {'availability': {
          'regions': [{ 'id': 'north-america', 'name': 'Північна Америка', 'countries': ['us', 'ca'] }],
          'langRules': [{ 'where': ['@north-america'], 'site': ['en'], 'game': ['en'] }],
          'items': { 'galaxy:art': { 'status': 'soon' }, 'game:math:shop': { 'status': 'on', 'scope': 'only', 'where': ['PL'] },
                     'game:math:add': { 'status': 'on', 'opens': '2999-01-01', 'before': 'soon' },
                     'game:math:sub': { 'status': 'on', 'opens': '2999-01-01', 'before': 'hidden' },
                     'game:math:mul': { 'status': 'on', 'opens': '2000-01-01', 'before': 'hidden' }, 'junk': {} } } }"""));
    assertEquals(200, kept.status(), kept.body().toString());
    // No GitHub token here: what the site shows changed, but no build can be ordered.
    assertEquals("off", kept.body().get("siteBuild").asText());
    assertEquals(json("['US','CA']"), kept.body().at("/availability/regions/0/countries"));
    assertFalse(kept.body().at("/availability/items").has("junk"));
    assertEquals(kept.body().get("availability"), asAdmin("GET", "/api/admin/users?part=availability", null).body().get("availability"));

    JsonNode us = call("GET", "/api/health", null, "x-forwarded-for", US_ADDRESS).body().get("availability");
    assertEquals(json("{'site':['en'],'game':['en']}"), us.get("langs"));
    assertEquals(json("{'hidden':['math:sub','math:shop'],'soon':['math:add'],'opens':{'math:add':'2999-01-01'}}"), us.get("games"));
    assertEquals(json("{'hidden':[],'soon':['art'],'opens':{}}"), us.get("galaxies"));
    assertEquals(json("{'hidden':['math:sub'],'soon':['math:add'],'opens':{'math:add':'2999-01-01'}}"), call("GET", "/api/health", null, "x-forwarded-for", PL_ADDRESS).body().at("/availability/games"));
    // The site is told only what it needs of its reader: the country, the site's languages, the paid mode, and the
    // showcase — with the paid mode off, Classic and no ribbon (`/admin/showcase`).
    String classic = "'showcase':{'siteTheme':'classic','ticker':{'enabled':false,'discountPercent':null,'autoDiscountPercent':0}}";
    assertEquals(json("{'country':'US','langs':['en'],'paid':false," + classic + "}"), call("GET", "/api/site/visitor", null, "x-forwarded-for", US_ADDRESS).body());
    assertEquals(json("{'country':'PL','langs':null,'paid':false," + classic + "}"), call("GET", "/api/site/visitor", null, "x-forwarded-for", PL_ADDRESS).body());
    // The showcase is the owner's: without the admin key it can be neither read nor changed.
    assertEquals(401, call("GET", "/api/admin/showcase", null).status());
    assertEquals(401, call("PUT", "/api/admin/showcase", Map.of("base", Map.of("theme", "black_friday"))).status());
    assertEquals("basic_required", asAdmin("PUT", "/api/admin/showcase", Map.of("base", Map.of("basic", false))).text("error"));
    assertEquals("classic", asAdmin("GET", "/api/admin/showcase", null).body().at("/active/storefronts/site/theme").asText());
    // The site is built from what is offered anywhere: «only in PL» has its page, what waits for its day has none.
    assertEquals(404, call("GET", "/api/health/site", null).status(), "the site's build asks the site's own address");
    JsonNode site = call("GET", "/api/site/build", null).body();
    assertEquals(json("{'hidden':['math:sub'],'soon':['math:add'],'opens':{'math:add':'2999-01-01'}}"), site.get("games"));
    assertEquals(json("{'hidden':[],'soon':['art'],'opens':{}}"), site.get("galaxies"));
    assertFalse(site.has("langs"));
  }

  @Test
  @Order(11)
  void theCloudVoiceSpeaksWithTheOwnersKeyAndEachPhraseIsPaidForOnce() throws Exception {
    assertEquals("tts_disabled", asParent("POST", "/api/tts", Map.of("text", "Привіт")).text("error"));
    assertEquals("invalid_key", asAdmin("POST", "/api/admin/speech", Map.of("label", "x", "scope", "global")).text("error"));

    Answer made = asAdmin("POST", "/api/admin/speech", Map.of("label", " Головний ", "key", "AIza-secret-1234", "scope", "global", "accountIds", List.of()));
    assertEquals(200, made.status(), made.body().toString());
    JsonNode key = made.body().at("/keys/0");
    assertEquals("Головний", key.get("label").asText());
    assertEquals("…1234", key.get("keyHint").asText());
    assertTrue(key.get("readable").asBoolean());
    assertTrue(key.get("isGlobal").asBoolean());
    assertFalse(key.has("encryptedKey"), "a stored key never leaves the server");
    assertFalse(made.body().toString().contains("AIza-secret"));
    int keyId = made.body().get("id").asInt();

    assertTrue(asParent("GET", "/api/state", null).body().at("/features/cloudTts").asBoolean());
    assertEquals("invalid_text", asParent("POST", "/api/tts", Map.of("text", "  ")).text("error"));
    assertEquals("TVAz", asParent("POST", "/api/tts", Map.of("text", "Привіт,   світе!")).text("audio"));
    assertEquals("TVAz", asParent("POST", "/api/tts", Map.of("text", "Привіт, світе!")).text("audio"));
    assertEquals(1, spoken.size(), "the second time the phrase comes from the cache");
    assertEquals(json("{'input':{'ssml':'<speak>Привіт,<break time=\\\"120ms\\\"/> світе!</speak>'},'voice':{'languageCode':'uk-UA','name':'uk-UA-Wavenet-B'},'audioConfig':{'audioEncoding':'MP3','speakingRate':0.95}}"), spoken.get(0));
    // A Ukrainian voice is never handed a Polish phrase.
    asParent("POST", "/api/tts", Map.of("text", "Cześć", "lang", "pl"));
    assertEquals("pl-PL-Wavenet-A", spoken.get(1).at("/voice/name").asText());

    assertTrue(asAdmin("POST", "/api/admin/speech?test=1", Map.of("keyId", keyId)).body().get("ok").asBoolean());
    assertTrue(spoken.get(2).at("/input/ssml").asText().startsWith("<speak>Привіт!"), "a voice is tried with a phrase of its own language");
    assertEquals("no_key", asAdmin("POST", "/api/admin/speech?test=1", Map.of("keyId", 9999)).text("error"));

    // Each language is read by its own voice, whatever key reads it: nothing in the settings chooses another.
    assertFalse(asAdmin("GET", "/api/admin/users?part=settings", null).body().get("settings").has("voices"));
    asParent("POST", "/api/tts", Map.of("text", "Hello", "lang", "en"));
    assertEquals("en-US-Wavenet-F", spoken.get(spoken.size() - 1).at("/voice/name").asText());
    assertTrue(asAdmin("POST", "/api/admin/speech?test=1", Map.of("keyId", keyId, "lang", "pl")).body().get("ok").asBoolean());
    assertEquals("pl-PL-Wavenet-A", spoken.get(spoken.size() - 1).at("/voice/name").asText(), "a key is tried in the voice of the language");

    // Switched off for one account; then the key is given to that account alone.
    assertTrue(asAdmin("PUT", "/api/admin/users", Map.of("parentId", parentId, "speechEnabled", false)).body().get("speechOff").asBoolean());
    assertEquals("tts_disabled", asParent("POST", "/api/tts", Map.of("text", "Привіт, світе!")).text("error"));
    asAdmin("PUT", "/api/admin/users", Map.of("parentId", parentId, "speechEnabled", true));
    Answer scoped = asAdmin("PUT", "/api/admin/speech", Map.of("id", keyId, "label", "Лише мама", "key", "", "scope", "accounts", "accountIds", List.of(parentId)));
    assertEquals(json("[" + parentId + "]"), scoped.body().at("/keys/0/accountIds"));
    assertFalse(scoped.body().at("/keys/0/isGlobal").asBoolean());
    assertEquals("…1234", scoped.body().at("/keys/0/keyHint").asText(), "an empty key keeps the stored secret");
    assertFalse(scoped.body().at("/keys/0").has("voice"), "a key has no voice of its own");
    assertTrue(asParent("GET", "/api/state", null).body().at("/features/cloudTts").asBoolean());
    assertEquals(404, asAdmin("PUT", "/api/admin/speech", Map.of("id", 9999, "scope", "global")).status());

    assertEquals(0, asAdmin("DELETE", "/api/admin/speech?id=" + keyId, null).body().get("keys").size());
    assertFalse(asParent("GET", "/api/state", null).body().at("/features/cloudTts").asBoolean());
  }

  @Test
  @Order(12)
  void aLetterFromTheSiteIsKeptAndForwardedWithItsFiles() throws Exception {
    assertEquals("message_too_short", call("POST", "/api/site/letters", Map.of("message", "hi")).text("error"));
    assertEquals(200, call("POST", "/api/site/letters", Map.of("message", "I am a robot", "trap", "x")).status());
    assertEquals(0, mailed.size());

    Answer plain = call("POST", "/api/site/letters", Map.of("kind", "idea", "message", "Додайте гру про космос", "email", "mama@example.com"), "x-forwarded-host", "play.pulsarkids.com", "Accept-Language", "pl");
    assertEquals(json("{'ok':true}"), plain.body());
    assertEquals(1, mailed.size());
    JsonNode mail = mailed.get(0);
    assertEquals(json("['owner@example.com']"), mail.get("to"));
    assertEquals("mama@example.com", mail.get("reply_to").asText());
    assertTrue(mail.get("subject").asText().startsWith("Pulsar Kids · Ідея №"));
    assertTrue(mail.get("text").asText().contains("Відповісти: https://pulsarkids.com/parents/admin/feedback"), mail.get("text").asText());
    assertFalse(mail.has("attachments"));

    byte[] picture = new byte[2000];
    for (int i = 0; i < picture.length; i += 1) picture[i] = (byte) i;
    Answer open = call("POST", "/api/site/letters", json("{'kind':'bug','message':'Кнопка не працює','files':[{'name':'../знімок.png','type':'image/png','size':2000}]}"));
    int id = open.body().get("id").asInt();
    String token = open.text("token");
    assertEquals(1, mailed.size(), "a letter with files waits for them");
    String data = Base64.getEncoder().encodeToString(picture);
    assertEquals(403, call("PUT", "/api/site/letters", Map.of("id", id, "token", "forged", "file", 0, "part", 0, "data", data)).status());
    assertEquals("invalid_part", call("PUT", "/api/site/letters", Map.of("id", id, "token", token, "file", 0, "part", 1, "data", data)).text("error"));
    assertEquals(200, call("PUT", "/api/site/letters", Map.of("id", id, "token", token, "file", 0, "part", 0, "data", data)).status());
    assertEquals(1, FeedbackRules.partCount(2000));
    assertEquals(200, call("POST", "/api/site/letters", Map.of("id", id, "token", token, "finish", true)).status());
    assertEquals(2, mailed.size());
    assertEquals(json("[{'filename':'знімок.png','content':'" + data + "'}]"), mailed.get(1).get("attachments"));
    assertEquals("invalid_part", call("PUT", "/api/site/letters", Map.of("id", id, "token", token, "file", 0, "part", 0, "data", data)).text("error"), "a closed letter takes no more files");

    // The owner's side needs the key.
    assertEquals(401, call("GET", "/api/admin/feedback", null).status());
    // The letters have two sides now: the site's (`/api/site/letters`) and the owner's; the old address is gone.
    assertEquals(404, call("POST", "/api/feedback", Map.of("kind", "idea", "message", "Стара адреса листів")).status());
    assertEquals(401, call("PUT", "/api/admin/feedback", Map.of("id", 1, "status", "done")).status());
    JsonNode list = asAdmin("GET", "/api/admin/feedback", null).body();
    assertTrue(list.get("mailReady").asBoolean());
    assertEquals(2, list.get("letters").size());
    JsonNode bug = list.at("/letters/0");
    assertEquals(id, bug.get("id").asInt());
    assertEquals(json("[{'name':'знімок.png','type':'image/png','size':2000}]"), bug.get("files"));
    assertFalse(bug.get("mailedAt").isNull());
    assertFalse(bug.get("filesWaiting").asBoolean(), "the files are gone once the letter has left");
    assertEquals("no_reply_address", asAdmin("PUT", "/api/admin/feedback", Map.of("id", id, "reply", "Дякуємо!")).text("error"));

    int ideaId = list.at("/letters/1/id").asInt();
    JsonNode answered = asAdmin("PUT", "/api/admin/feedback", Map.of("id", ideaId, "reply", " Дякуємо, зробимо! ")).body();
    assertEquals("answered", answered.at("/letters/1/status").asText());
    assertEquals("Дякуємо, зробимо!", answered.at("/letters/1/replies/0/body").asText());
    assertEquals(json("['mama@example.com']"), mailed.get(2).get("to"));
    assertTrue(mailed.get(2).get("text").asText().contains("> Додайте гру про космос"));
    // The owner reads their mail in their own language; the sender is answered in the one they wrote in.
    assertTrue(mail.get("text").asText().contains("Тип: Ідея"), mail.get("text").asText());
    assertEquals("Odpowiedź od Pulsar Kids", mailed.get(2).get("subject").asText());
    assertTrue(mailed.get(2).get("text").asText().contains("napisano:"), mailed.get(2).get("text").asText());
    assertEquals("done", asAdmin("PUT", "/api/admin/feedback", Map.of("id", ideaId, "status", "done")).body().at("/letters/1/status").asText());
    assertEquals("invalid_request", asAdmin("PUT", "/api/admin/feedback", Map.of("id", ideaId, "status", "lost")).text("error"));
    assertEquals(200, asAdmin("PUT", "/api/admin/feedback", Map.of("id", ideaId, "resend", true)).status());
    assertEquals(4, mailed.size());
    assertEquals(1, asAdmin("DELETE", "/api/admin/feedback?id=" + ideaId, null).body().get("letters").size());
    assertEquals(404, asAdmin("DELETE", "/api/admin/feedback?id=" + ideaId, null).status());
  }

  @Test
  @Order(13)
  void ourOwnPagesMaySendEverythingAForeignPageOnlyToThePublicAddresses() throws Exception {
    Answer own = call("OPTIONS", "/api/state", null, "Origin", "https://parents.pulsarkids.com", "Access-Control-Request-Method", "PUT");
    assertEquals(204, own.status());
    assertEquals("https://parents.pulsarkids.com", own.raw().headers().firstValue("Access-Control-Allow-Origin").orElse(null));
    assertTrue(own.raw().headers().firstValue("Access-Control-Allow-Headers").orElse("").contains("x-admin-key"));
    assertEquals("http://192.168.1.20:4321", call("GET", "/api/health", null, "Origin", "http://192.168.1.20:4321").raw().headers().firstValue("Access-Control-Allow-Origin").orElse(null));

    Answer foreign = call("OPTIONS", "/api/state", null, "Origin", "https://evil-pulsarkids.com");
    assertNull(foreign.raw().headers().firstValue("Access-Control-Allow-Origin").orElse(null));
    Answer open = call("OPTIONS", "/api/site/letters", null, "Origin", "https://example.org");
    assertEquals("*", open.raw().headers().firstValue("Access-Control-Allow-Origin").orElse(null));
    assertEquals("Content-Type", open.raw().headers().firstValue("Access-Control-Allow-Headers").orElse(null));
  }

  @Test
  @Order(14)
  void aSwitchedOffAccountLetsNobodyInAndLosesNothing() throws Exception {
    assertEquals("invalid_enabled", asAdmin("PUT", "/api/admin/users", Map.of("parentId", parentId, "enabled", "no")).text("error"));
    assertEquals(404, asAdmin("PUT", "/api/admin/users", Map.of("parentId", 999999, "enabled", false)).status());
    assertTrue(asAdmin("PUT", "/api/admin/users", Map.of("parentId", parentId, "enabled", false)).body().get("disabled").asBoolean());

    Answer parent = call("POST", "/api/auth/login", Map.of("email", "mamatest@googlemail.com"));
    assertEquals(403, parent.status());
    assertEquals("account_disabled", parent.text("error"));
    assertEquals("account_disabled", call("POST", "/api/auth/child-login", Map.of("identifier", "marko_speed", "pin", "1234")).text("error"));
    // A session opened before the account was switched off ends at its save.
    assertEquals("account_disabled", asParent("GET", "/api/state", null).text("error"));
    assertEquals(403, asParent("PUT", "/api/state", Map.of("state", Map.of("children", List.of()))).status());

    assertFalse(asAdmin("PUT", "/api/admin/users", Map.of("parentId", parentId, "enabled", true)).body().get("disabled").asBoolean());
    assertEquals(200, call("POST", "/api/auth/login", Map.of("email", "mamatest@googlemail.com")).status());
    assertEquals(200, call("POST", "/api/auth/child-login", Map.of("identifier", "marko_speed", "pin", "1234")).status());
    assertFalse(asParent("GET", "/api/state", null).body().at("/state/children").isEmpty(), "the children are still there");
  }

  @Test
  @Order(15)
  void anAccountIsRemovedWithEverythingOfIts() throws Exception {
    // Its address on the worksheets' mailing list (typed otherwise) and its two Auth0 users go with it — step by step.
    call("POST", "/api/site/leads", Map.of("email", "mama.test@gmail.com", "page", "/worksheets/"));
    List<String> auth0Users = new CopyOnWriteArrayList<>(List.of("auth0|1", "google-oauth2|2"));
    boolean[] auth0Down = {true};
    Auth0Users.useDirectory(new Auth0Users.Directory() {
      @Override
      public List<String> idsOf(Auth0Users.Config config, String email) {
        assertEquals("mama.test+kids@gmail.com", email);
        return List.copyOf(auth0Users);
      }

      @Override
      public void delete(Auth0Users.Config config, String userId) {
        if (auth0Down[0]) throw new IllegalStateException("Auth0 delete user: HTTP 429 — Too Many Requests");
        auth0Users.remove(userId);
      }
    }, new Auth0Users.Config("tenant.example", "id", "secret"));
    try {
      JsonNode plan = asAdmin("GET", "/api/admin/erasure?id=" + parentId, null).body();
      assertEquals("mama.test+kids@gmail.com", plan.get("email").asText());
      assertEquals(List.of("stripe_subscriptions", "stripe_customers", "auth0", "letters", "sheet_leads", "invitations", "account"), plan.get("steps").findValuesAsText("step"));
      assertEquals("done", plan.at("/steps/0/status").asText(), "no subscription — nothing to do");
      assertEquals("pending", plan.at("/steps/2/status").asText());
      assertEquals(2, plan.at("/steps/2/items").size());
      assertEquals(1, plan.at("/steps/4/count").asInt());
      assertEquals(1, plan.at("/steps/6/items/0/children").asInt());

      // A step that fails says why, and nothing else is touched; the account waits for the others.
      JsonNode failed = asAdmin("POST", "/api/admin/erasure", Map.of("parentId", parentId, "step", "auth0")).body().get("step");
      assertEquals("failed", failed.get("status").asText());
      assertTrue(failed.get("error").asText().contains("429"));
      JsonNode blocked = asAdmin("POST", "/api/admin/erasure", Map.of("parentId", parentId, "step", "account")).body();
      assertTrue(blocked.at("/step/error").asText().startsWith("steps_left: auth0, sheet_leads"));
      assertFalse(blocked.get("gone").asBoolean());

      // Taken again, one by one.
      auth0Down[0] = false;
      assertEquals("done", asAdmin("POST", "/api/admin/erasure", Map.of("parentId", parentId, "step", "auth0")).body().at("/step/status").asText());
      assertEquals("done", asAdmin("POST", "/api/admin/erasure", Map.of("parentId", parentId, "step", "sheet_leads")).body().at("/step/status").asText());
      assertEquals("invalid_step", asAdmin("POST", "/api/admin/erasure", Map.of("parentId", parentId, "step", "everything")).text("error"));
      JsonNode gone = asAdmin("POST", "/api/admin/erasure", Map.of("parentId", parentId, "step", "account")).body();
      assertTrue(gone.get("gone").asBoolean());
    } finally {
      Auth0Users.useDirectory(null, null);
    }
    assertTrue(auth0Users.isEmpty());
    assertTrue(asAdmin("GET", "/api/admin/users?part=leads", null).body().findValuesAsText("email").stream().noneMatch((e) -> e.contains("mama")));
    assertEquals(404, asAdmin("GET", "/api/admin/erasure?id=" + parentId, null).status());
    assertEquals(404, asAdmin("DELETE", "/api/admin/users?id=" + parentId, null).status());
    assertEquals(1, asAdmin("GET", "/api/admin/users", null).body().get("accounts").size());
    assertTrue(asParent("GET", "/api/state", null).body().get("state").isNull());
    assertEquals(404, call("POST", "/api/auth/child-login", Map.of("identifier", "marko_speed", "pin", "1234")).status());
  }

  @Test
  @Order(16)
  void aParentDeletesTheirOwnAccountAndAChildCannot() throws Exception {
    String token = call("POST", "/api/auth/login", Map.of("email", "tato@example.com")).text("token");
    call("PUT", "/api/state", json("{'state':{'children':[{'id':'kid-9','profile':{'name':'Ігор','nickname':'ihor_fast','pin':'4321'}}]}}"), "Authorization", "Bearer " + token);
    String child = call("POST", "/api/auth/child-login", Map.of("identifier", "ihor_fast", "pin", "4321")).text("token");

    // A child's session may not remove the family's account, and nobody does it unsigned.
    Answer refused = call("DELETE", "/api/state", null, "Authorization", "Bearer " + child);
    assertEquals(403, refused.status());
    assertEquals("parent_only", refused.text("error"));
    assertEquals(401, call("DELETE", "/api/state", null).status());
    assertEquals(200, call("POST", "/api/auth/child-login", Map.of("identifier", "ihor_fast", "pin", "4321")).status());

    // «Never show the first child's wizard again» is the account's own setting: the parent's session only, kept on the server.
    assertEquals("parent_only", call("PUT", "/api/state/prefs", Map.of("childWizardOff", true), "Authorization", "Bearer " + child).text("error"));
    assertEquals(200, call("PUT", "/api/state/prefs", Map.of("childWizardOff", true), "Authorization", "Bearer " + token).status());
    assertTrue(call("GET", "/api/state", null, "Authorization", "Bearer " + token).body().at("/state/childWizardOff").asBoolean());
    assertEquals(200, call("PUT", "/api/state/prefs", Map.of(), "Authorization", "Bearer " + token).status());
    assertTrue(call("GET", "/api/state", null, "Authorization", "Bearer " + token).body().at("/state/childWizardOff").asBoolean(), "absent — unchanged");

    // The parent's own does: the account, the child and the child's way in are gone at once.
    assertEquals(200, call("DELETE", "/api/state", null, "Authorization", "Bearer " + token).status());
    assertEquals(0, asAdmin("GET", "/api/admin/users", null).body().get("accounts").size());
    assertEquals(404, call("POST", "/api/auth/child-login", Map.of("identifier", "ihor_fast", "pin", "4321")).status());
  }
  /** An event as Stripe would send it, signed with the webhook's secret. */
  private Answer stripeEvent(String type, String object, String secret) throws Exception {
    String payload = "{\"id\":\"evt_" + System.nanoTime() + "\",\"object\":\"event\",\"api_version\":\"" + com.stripe.Stripe.API_VERSION + "\",\"type\":\"" + type + "\",\"data\":{\"object\":" + object + "}}";
    long at = System.currentTimeMillis() / 1000;
    String signature = "t=" + at + ",v1=" + com.stripe.net.Webhook.Util.computeHmacSha256(secret, at + "." + payload);
    return call("POST", "/api/billing/webhook", payload, "Stripe-Signature", signature);
  }

  private long asAdminAccountId(String email) throws Exception {
    for (JsonNode account : asAdmin("GET", "/api/admin/users", null).body().get("accounts")) if (account.get("email").asText().equals(email)) return account.get("id").asLong();
    return -1;
  }

  private static String invoice(String id, long amount, String email) {
    return json("{'id':'" + id + "','object':'invoice','amount_paid':" + amount + ",'currency':'pln','customer':'cus_1','customer_email':'" + email + "','number':'PK-0001','hosted_invoice_url':'https://invoice.stripe.com/i/x','invoice_pdf':'https://pay.stripe.com/invoice/x/pdf',"
        + "'parent':{'type':'subscription_details','subscription_details':{'subscription':'sub_1','metadata':{'lang':'pl'}}}}").toString();
  }

  @Test
  @Order(20)
  void aPaidInvoiceIsTakenAndMailedByStripeNotByUs() throws Exception {
    long before = mailed.stream().filter((m) -> m.at("/to/0").asText().equals("rodzic@example.com")).count();
    // Only Stripe's signature is believed.
    assertEquals("invalid_signature", stripeEvent("invoice.paid", invoice("in_1", 12999, "rodzic@example.com"), "whsec_someone_else").text("error"));
    assertTrue(stripeEvent("invoice.paid", invoice("in_1", 12999, "rodzic@example.com"), WEBHOOK_SECRET).body().get("received").asBoolean());
    // The receipt and every other letter about paying are Stripe's own: the API sends none.
    for (String type : List.of("invoice.payment_failed", "invoice.payment_action_required")) assertEquals(200, stripeEvent(type, invoice("in_3", 12999, "rodzic@example.com"), WEBHOOK_SECRET).status());
    assertEquals(before, mailed.stream().filter((m) -> m.at("/to/0").asText().equals("rodzic@example.com")).count());
    // A subscription event of Stripe is taken whatever the paid mode: nothing of it is kept here — the plan is read from
    // Stripe when it is asked (`SubscriptionService`), the event only drops what was kept of its customer.
    String subscription = json("{'id':'sub_e2e','object':'subscription','customer':'cus_e2e','status':'trialing','trial_end':1893456000,'cancel_at_period_end':false,"
        + "'metadata':{'parent_id':'999999'},'items':{'object':'list','data':[{'id':'si_1','object':'subscription_item','current_period_end':1893456000,'quantity':1,"
        + "'price':{'id':'price_x','object':'price','product':'pulsar_family_pro','recurring':{'interval':'year'}}}]}}").toString();
    assertEquals(200, stripeEvent("customer.subscription.created", subscription, WEBHOOK_SECRET).status());
    // Real money cannot be chosen before its keys are set.
    assertEquals("test", asAdmin("GET", "/api/admin/users?part=settings", null).body().at("/settings/stripeMode").asText());
    assertFalse(asAdmin("GET", "/api/admin/users?part=settings", null).body().at("/settings/modes/live").asBoolean());
    assertEquals("stripe_mode_not_ready", asAdmin("PUT", "/api/admin/users?part=settings", Map.of("stripeMode", "live")).body().get("error").asText());
    // An event of real money is signed by its own endpoint, and is taken too.
    Env.set("STRIPE_LIVE_WEBHOOK_SECRET", LIVE_WEBHOOK_SECRET);
    try {
      String live = subscription.replace("\"sub_e2e\"", "\"sub_live\"").replace("\"object\":\"subscription\",", "\"object\":\"subscription\",\"livemode\":true,");
      assertEquals(200, stripeEvent("customer.subscription.created", live, LIVE_WEBHOOK_SECRET).status());
    } finally {
      Env.set("STRIPE_LIVE_WEBHOOK_SECRET", null);
    }
    // Other events are acknowledged and left alone.
    assertEquals(200, stripeEvent("customer.created", "{\"id\":\"cus_2\",\"object\":\"customer\"}", WEBHOOK_SECRET).status());
  }

  @org.springframework.beans.factory.annotation.Autowired
  com.pulsarkids.api.mail.service.DigestService digests;

  @org.springframework.beans.factory.annotation.Autowired
  com.pulsarkids.api.mail.service.LockedGamesLetter lockedGames;

  @org.springframework.beans.factory.annotation.Autowired
  com.pulsarkids.api.service.BillingService billingService;

  @org.springframework.beans.factory.annotation.Autowired
  com.pulsarkids.api.service.MarketingService marketingService;

  /** As if paying had first been switched on at `at` (the switch itself is left as it is). */
  private void paidSince(java.time.Instant at) {
    marketingService.setSetting(com.pulsarkids.api.service.MarketingService.PAID_SINCE_KEY, com.fasterxml.jackson.databind.node.TextNode.valueOf(at.toString()));
    // Saving the switch makes the service read the day anew.
    marketingService.setPaidMode(marketingService.paidModeStored());
  }

  @org.springframework.beans.factory.annotation.Autowired
  com.pulsarkids.api.mail.service.MailOutbox outbox;

  private static String familySave(int tasks, int artifacts, String progress) {
    return ("{'state': {'activeChildId': 'mail-kid', 'parentLang': 'uk', 'children': [{ 'id': 'mail-kid', 'profile': { 'name': 'Софійка', 'gender': 'girl' },"
        + " 'artifacts': " + artifacts + ", 'tasksCompleted': " + tasks + ", 'progress': " + progress + ","
        + " 'milestones': [{ 'id': 'g1', 'amount': 300, 'reward': 'Похід у кіно' }] }] } }").replace('\'', '"');
  }

  @Test
  @Order(30)
  void theWeeklyDigestTellsTheWeekOnFridayEveningOnceAndCanBeSwitchedOff() throws Exception {
    Answer login = call("POST", "/api/auth/login", Map.of("email", "digest@example.com", "create", true));
    String token = login.text("token");
    long id = login.body().at("/user/id").asLong();
    String[] auth = {"Authorization", "Bearer " + token};

    // Every switch is on for a new account — the digest, the news, tips and offers (apart since 2026-11-25); the browser tells the time zone.
    JsonNode switches = call("GET", "/api/mail/subscriptions", null, auth).body();
    // Whether tips and offers are still to be asked about depends on the account's day (`Engagement.ASKED_SINCE`).
    ((com.fasterxml.jackson.databind.node.ObjectNode) switches).remove("askOffers");
    assertEquals(json("{'email':'digest@example.com','digest':true,'marketing':true,'offers':true,'lockedGames':true,'timeZone':null}"), switches);
    JsonNode set = call("PUT", "/api/mail/subscriptions", Map.of("timeZone", "Europe/Kyiv", "marketing", false), auth).body();
    assertEquals("Europe/Kyiv", set.get("timeZone").asText());
    assertFalse(set.get("marketing").asBoolean());
    assertTrue(set.get("offers").asBoolean(), "the news off leaves the offers alone");
    JsonNode offersOff = call("PUT", "/api/mail/subscriptions", Map.of("offers", false), auth).body();
    assertFalse(offersOff.get("offers").asBoolean());
    assertTrue(offersOff.get("digest").asBoolean(), "the offers off leave the digest alone");
    assertEquals("Europe/Kyiv", call("PUT", "/api/mail/subscriptions", Map.of("timeZone", "Mars/Olympus"), auth).body().get("timeZone").asText(), "a zone nobody knows is not kept");

    // A letter's link opens the switches with no session — the address masked — and nothing else.
    String link = com.pulsarkids.api.mail.core.MailTokens.sign(id);
    assertEquals("d•••@example.com", call("GET", "/api/mail/subscriptions?t=" + link, null).text("email"));
    assertEquals(401, call("GET", "/api/mail/subscriptions?t=" + id + ".AAAAAAAAAAAAAAAAAAAAAA", null).status());
    assertEquals(401, call("GET", "/api/state", null, "Authorization", "Bearer " + link).status(), "the link's token is not a session");

    // What the child had when the module first looked is the base; the week is what came after.
    assertEquals(200, call("PUT", "/api/state", familySave(10, 40, "{'math:add': 3}"), auth).status());
    digests.ensureBases();
    assertEquals(200, call("PUT", "/api/state", familySave(52, 160, "{'math:add': 7, 'math:add#plays': 9, 'geography:flags': 3}"), auth).status());

    java.time.Instant thursday = java.time.Instant.parse("2026-11-19T17:30:00Z");
    java.time.Instant fridayAfternoon = java.time.Instant.parse("2026-11-20T15:00:00Z");
    java.time.Instant fridayEvening = java.time.Instant.parse("2026-11-20T17:00:00Z"); // 19:00 in Kyiv
    digests.pass(thursday);
    digests.pass(fridayAfternoon);
    assertTrue(digestsTo("digest@example.com").isEmpty(), "not before Friday 17:30 where the parent is");
    digests.pass(fridayAfternoon.plusSeconds(2400)); // 17:40 in Kyiv
    digests.pass(fridayEvening);
    assertEquals(1, digestsTo("digest@example.com").size(), "one digest a week");

    JsonNode letter = digestsTo("digest@example.com").get(0);
    assertEquals("digest-uk", letter.at("/template/id").asText());
    assertEquals("2026-11-20T16:30:00Z", letter.get("scheduled_at").asText(), "Resend sends it at 18:30 in Kyiv");
    assertEquals("Тиждень у Pulsar Kids: Софійка", letter.get("subject").asText(), "in the cabinet's language");
    String text = letter.at("/template/variables/BODY").asText();
    assertTrue(text.contains("Виконано завдань: 42"), text);
    assertTrue(text.contains("Зароблено нагород: 120"), text);
    assertTrue(text.contains("Математика — пройдено кроків: 4") && text.contains("Географія — пройдено кроків: 2"), text);
    assertTrue(text.contains("Розпочато нових ігор: 1") && text.contains("«Похід у кіно»"), text);
    assertTrue(text.startsWith("Софійка"), text);
    assertTrue(letter.at("/headers/List-Unsubscribe").asText().contains("/api/mail/unsubscribe?t="), letter.toString());
    assertEquals("List-Unsubscribe=One-Click", letter.at("/headers/List-Unsubscribe-Post").asText());

    // The one-click unsubscribe of the header switches the digest off; the next Friday brings nothing.
    assertEquals(200, call("POST", "/api/mail/unsubscribe?t=" + java.net.URLEncoder.encode(link, StandardCharsets.UTF_8) + "&kind=digest", "List-Unsubscribe=One-Click").status());
    assertFalse(call("GET", "/api/mail/subscriptions", null, auth).body().get("digest").asBoolean());
    digests.pass(fridayEvening.plus(java.time.Duration.ofDays(7)));
    assertEquals(1, digestsTo("digest@example.com").size());

    // The owner sees the outbox and may look at an account's digest in their own mailbox.
    JsonNode admin = asAdmin("GET", "/api/admin/mail", null).body();
    assertFalse(admin.get("sending").asBoolean(), "tests never send by the clock");
    assertTrue(asAdmin("POST", "/api/admin/mail", Map.of("action", "preview", "parentId", id)).body().get("queued").asBoolean());
    assertEquals(401, call("GET", "/api/admin/mail", null).status());
  }



  // ---------------------------------------------------------------------------
  // Paying — against Stripe's sandbox: plans, codes and gifts are Stripe's alone
  // ---------------------------------------------------------------------------

  @org.springframework.beans.factory.annotation.Autowired
  com.pulsarkids.api.service.SubscriptionService subscriptionService;

  @FunctionalInterface
  private interface Sandboxed {
    void run(List<Long> made) throws Exception;
  }

  /**
   * A test of paying in Stripe's sandbox, with the paid mode on. Skipped with no sandbox key. Every account it makes is
   * deleted after it — and with it its Stripe customer and subscriptions (the erasure's own steps).
   */
  private void inSandbox(Sandboxed body) throws Exception {
    String key = com.pulsarkids.api.support.StripeSandbox.key();
    org.junit.jupiter.api.Assumptions.assumeTrue(key != null, "no Stripe sandbox key: the tests of paying are skipped");
    Env.set("STRIPE_SECRET_KEY", key);
    asAdmin("PUT", "/api/admin/users?part=settings", Map.of("paidMode", true));
    List<Long> made = new ArrayList<>();
    try {
      body.run(made);
    } finally {
      asAdmin("PUT", "/api/admin/users?part=settings", Map.of("paidMode", false));
      for (long id : made) asAdmin("DELETE", "/api/admin/users?id=" + id, null);
      Env.set("STRIPE_SECRET_KEY", null);
    }
  }

  /** A new account in the sandbox's test: its sign-in's answer; its id goes into `made`. */
  private Answer signUp(List<Long> made, String name, Map<String, Object> extra) throws Exception {
    Map<String, Object> body = new java.util.HashMap<>(extra);
    body.put("email", name + "-" + System.nanoTime() + "@example.com");
    body.put("create", true);
    Answer login = call("POST", "/api/auth/login", body);
    made.add(login.body().at("/user/id").asLong());
    return login;
  }

  private static com.stripe.StripeClient sandbox() {
    return new com.stripe.StripeClient(com.pulsarkids.api.support.StripeSandbox.key());
  }

  @Test
  void theFreePlanIsAStripeSubscriptionOfNothingAndHoldsThePlansRules() throws Exception {
    inSandbox((made) -> {
      Answer login = signUp(made, "basic", Map.of());
      String[] auth = {"Authorization", "Bearer " + login.text("token")};
      long id = login.body().at("/user/id").asLong();
      // Everyone is on the free plan from the first visit: a subscription of nothing on the account's customer.
      JsonNode chosen = call("GET", "/api/billing/me", null, auth).body();
      assertEquals("free", chosen.get("access").asText(), chosen.toString());
      assertFalse(chosen.get("mustChoose").asBoolean());
      String customer = subscriptionService.customerOf((int) id, com.pulsarkids.api.model.BillingMode.TEST);
      assertNotNull(customer);
      com.stripe.model.Subscription basic = sandbox().v1().subscriptions().list(com.stripe.param.SubscriptionListParams.builder().setCustomer(customer).build()).getData().get(0);
      assertEquals(0L, basic.getItems().getData().get(0).getPrice().getUnitAmount());
      assertTrue(asAdmin("GET", "/api/admin/users?part=consoles&id=" + id, null).body().get("stripe").asText().contains(customer));
      // Basic has room for one child, its own screen time, no goals.
      Answer crowded = call("PUT", "/api/state", json("{'state':{'children':[{'id':'b-1-" + id + "','profile':{'name':'Марко'}},{'id':'b-2-" + id + "','profile':{'name':'Нова'}}]}}"), auth);
      assertEquals("child_limit", crowded.text("error"));
      JsonNode limits = call("GET", "/api/state", null, auth).body().get("limits");
      assertEquals(1, limits.get("children").asInt());
      assertTrue(limits.get("openClock").asBoolean());
      // Basic shows no progress: no weekly letter on Friday evening.
      call("PUT", "/api/mail/subscriptions", Map.of("timeZone", "Europe/Kyiv"), auth);
      assertEquals(200, call("PUT", "/api/state", familySave(10, 40, "{'math:add': 3}").replace("mail-kid", "basic-kid-" + id), auth).status());
      digests.ensureBases();
      assertEquals(200, call("PUT", "/api/state", familySave(20, 80, "{'math:add': 5}").replace("mail-kid", "basic-kid-" + id), auth).status());
      digests.pass(java.time.Instant.parse("2026-11-27T17:00:00Z"));
      assertTrue(digestsTo(login.body().at("/user/email").asText()).isEmpty(), "Basic does not show progress: no weekly letter");
      // The admin page reads the plan from Stripe.
      for (JsonNode account : asAdmin("GET", "/api/admin/users", null).body().get("accounts"))
        if (account.get("id").asLong() == id) assertEquals("free", account.at("/billing/access").asText());
    });
  }

  @Test
  void aCodeFreeForEverIsRedeemedAndCountedByStripeAndTheCodesAFamilyCameWithAreOnItsCustomer() throws Exception {
    inSandbox((made) -> {
      String text = "T" + Long.toString(System.nanoTime(), 36).toUpperCase();
      com.stripe.model.PromotionCode code = sandbox().v1().promotionCodes().create(com.stripe.param.PromotionCodeCreateParams.builder()
          .setPromotion(com.stripe.param.PromotionCodeCreateParams.Promotion.builder().setType(com.stripe.param.PromotionCodeCreateParams.Promotion.Type.COUPON).setCoupon("FREE_100_FOREVER").build())
          .setCode(text).setMaxRedemptions(1L).build());
      try {
        // The sign-in page asks what the code gives — however it is typed.
        assertEquals(json("{'code':'" + text + "','valid':true,'reward':'lifetime_free'}"), call("GET", "/api/promo?code=" + text.toLowerCase(), null).body());
        assertFalse(call("GET", "/api/promo?code=NO_SUCH_CODE", null).body().get("valid").asBoolean());
        // The first family takes it: Family for nothing, at once, and Stripe counts the use.
        Answer first = signUp(made, "free-code", Map.of("promo", text, "offer", "SPRING-LINK"));
        assertEquals("lifetime_free", first.text("promo"));
        JsonNode gift = call("GET", "/api/billing/me", null, "Authorization", "Bearer " + first.text("token")).body();
        assertEquals("max", gift.get("access").asText(), gift.toString());
        assertEquals(1L, sandbox().v1().promotionCodes().retrieve(code.getId()).getTimesRedeemed());
        // The codes the family came with are on its Stripe customer, and the owner sees them.
        long id = first.body().at("/user/id").asLong();
        for (JsonNode account : asAdmin("GET", "/api/admin/users", null).body().get("accounts")) {
          if (account.get("id").asLong() != id) continue;
          assertEquals("SPRING-LINK", account.at("/billing/offer").asText());
          assertEquals(text, account.at("/billing/promoCode").asText());
          assertEquals("max", account.at("/billing/access").asText());
        }
        // The code was for one family: Stripe has spent it — the next takes nothing, and still signs in.
        Answer second = signUp(made, "free-code-2", Map.of("promo", text));
        assertEquals(200, second.status());
        assertTrue(second.body().get("promo").isNull());
        assertEquals("free", call("GET", "/api/billing/me", null, "Authorization", "Bearer " + second.text("token")).body().get("access").asText());
        assertFalse(call("GET", "/api/promo?code=" + text, null).body().get("valid").asBoolean(), "used up, by Stripe's count");
      } finally {
        sandbox().v1().promotionCodes().update(code.getId(), com.stripe.param.PromotionCodeUpdateParams.builder().setActive(false).build());
      }
    });
  }

  @Test
  void aFounderHasFamilyForNothingInStripe() throws Exception {
    inSandbox((made) -> {
      Answer login = signUp(made, "founder", Map.of());
      long id = login.body().at("/user/id").asLong();
      assertTrue(subscriptionService.grantFounder((int) id));
      assertFalse(subscriptionService.grantFounder((int) id), "given once");
      JsonNode me = call("GET", "/api/billing/me", null, "Authorization", "Bearer " + login.text("token")).body();
      assertEquals("max", me.get("access").asText(), me.toString());
      assertFalse(me.get("mustChoose").asBoolean());
      assertTrue(call("GET", "/api/state", null, "Authorization", "Bearer " + login.text("token")).body().at("/limits/children").isNull(), "a founder is on Max: any number of children");
    });
  }

  @Test
  void whatIsLeftOfBasicGoesToTheBalanceWhenFamilyReplacesIt() throws Exception {
    inSandbox((made) -> {
      Answer login = signUp(made, "upgrade", Map.of());
      long id = login.body().at("/user/id").asLong();
      String[] auth = {"Authorization", "Bearer " + login.text("token")};
      assertEquals("free", call("GET", "/api/billing/me", null, auth).body().get("access").asText());
      String customer = subscriptionService.customerOf((int) id, com.pulsarkids.api.model.BillingMode.TEST);
      com.stripe.model.PaymentMethod card = sandbox().v1().paymentMethods().attach("pm_card_visa", com.stripe.param.PaymentMethodAttachParams.builder().setCustomer(customer).build());
      com.pulsarkids.api.core.Catalog.View view = billingService.catalog(com.pulsarkids.api.model.BillingMode.TEST);
      String family = null;
      for (com.pulsarkids.api.model.PlanTier tier : new com.pulsarkids.api.model.PlanTier[] {com.pulsarkids.api.model.PlanTier.BASIC, com.pulsarkids.api.model.PlanTier.FAMILY}) {
        String plan = com.pulsarkids.api.core.Catalog.planId(view, tier);
        com.pulsarkids.api.core.Catalog.Order order = com.pulsarkids.api.core.Catalog.order(view, plan, "US", com.pulsarkids.api.model.BillingPeriod.MONTH, com.pulsarkids.api.core.Catalog.childrenIncluded(view, plan)).order();
        family = sandbox().v1().subscriptions().create(com.stripe.param.SubscriptionCreateParams.builder().setCustomer(customer).setDefaultPaymentMethod(card.getId())
            .addItem(com.stripe.param.SubscriptionCreateParams.Item.builder().setPrice(order.planPriceId()).setQuantity(1L).build()).build()).getId();
        subscriptionService.forget(customer);
        assertEquals(tier.wire(), call("GET", "/api/billing/me", null, auth).body().get("access").asText());
      }
      com.stripe.model.checkout.Session paid = new com.stripe.model.checkout.Session();
      paid.setClientReferenceId(String.valueOf(id));
      paid.setSubscription(family);
      paid.setCustomer(customer);
      paid.setLivemode(false);
      subscriptionService.checkoutCompleted(paid);
      assertEquals(-299L, sandbox().v1().customers().retrieve(customer).getBalance(), "Basic's month, just paid, is on the balance");
    });
  }

  @Test
  void aGameClosedInThePlanIsNotBegunAndIsToldToTheParentsInOneEveningLetter() throws Exception {
    inSandbox((made) -> {
      Answer login = signUp(made, "closed", Map.of());
      String[] auth = {"Authorization", "Bearer " + login.text("token")};
      long id = login.body().at("/user/id").asLong();
      String child = "closed-kid-" + id;
      assertEquals(200, call("PUT", "/api/state", json("{'state':{'children':[{'id':'" + child + "','profile':{'name':'Марко'}}]}}"), auth).status());
      try {
        assertEquals(400, asAdmin("PUT", "/api/admin/plans-config", Map.of("plans", Map.of("free", Map.of("games", Map.of("no:such", false))))).status());
        JsonNode kept = asAdmin("PUT", "/api/admin/plans-config", Map.of("plans", Map.of("free", Map.of("games", Map.of("history:dinosaurs", false, "math:add", false, "math:sub", false))))).body();
        assertFalse(kept.at("/plans/free/games/history:dinosaurs").asBoolean(), kept.toString());
        assertTrue(kept.at("/plans/basic/games/history:dinosaurs").asBoolean());
        JsonNode limits = call("GET", "/api/state", null, auth).body().get("limits");
        assertEquals(3, limits.get("closedGames").size(), limits.toString());
        assertFalse(limits.at("/rights/progress").asBoolean());
        // The server holds the game closed however it was opened.
        assertEquals("game_closed", call("POST", "/api/v1/session/start", Map.of("tz_offset_min", 0, "child_profile_id", child, "gameId", "history:dinosaurs"), auth).text("error"));
        assertEquals(200, call("POST", "/api/v1/session/start", Map.of("tz_offset_min", 0, "child_profile_id", child, "gameId", "math:mul"), auth).status());
        // Two touches are nothing; three are told, the most touched first; an open game is not counted.
        for (int i = 0; i < 3; i++) call("POST", "/api/child/locked-game", Map.of("childId", child, "gameId", "history:dinosaurs"), auth);
        for (int i = 0; i < 4; i++) call("POST", "/api/child/locked-game", Map.of("childId", child, "gameId", "math:add"), auth);
        for (int i = 0; i < 2; i++) call("POST", "/api/child/locked-game", Map.of("childId", child, "gameId", "math:sub"), auth);
        for (int i = 0; i < 5; i++) call("POST", "/api/child/locked-game", Map.of("childId", child, "gameId", "math:mul"), auth);
        call("PUT", "/api/mail/subscriptions", Map.of("timeZone", "Europe/Kyiv"), auth);
        java.time.Instant evening = java.time.Instant.parse("2026-12-10T17:30:00Z");
        assertEquals(0, lockedGames.pass(evening.minusSeconds(3600)), "not the evening yet");
        int before = mailed.size();
        assertEquals(1, lockedGames.pass(evening));
        JsonNode letter = mailed.get(before);
        assertTrue(letter.at("/template/id").asText().startsWith("locked-games-"), letter.toString());
        String told = letter.at("/template/variables/GAMES").asText();
        assertEquals(2, told.split("\n").length, told);
        assertTrue(told.startsWith(com.pulsarkids.api.core.GameIndex.title("math:add", com.pulsarkids.api.model.Lang.EN)) || told.contains("4"), told);
        assertTrue(letter.at("/headers/List-Unsubscribe").asText().contains("locked_games"), letter.toString());
        assertEquals(0, lockedGames.pass(evening.plusSeconds(600)), "one letter an evening");
        // Switched off: nothing, however many touches.
        for (int i = 0; i < 4; i++) call("POST", "/api/child/locked-game", Map.of("childId", child, "gameId", "math:sub"), auth);
        assertFalse(call("PUT", "/api/mail/subscriptions", Map.of("lockedGames", false), auth).body().get("lockedGames").asBoolean());
        assertEquals(0, lockedGames.pass(evening.plusSeconds(86_400)));
        // The quality of the tasks is kept, and shown only where the plan shows progress.
        assertEquals(200, call("POST", "/api/child/quality", Map.of("childId", child, "gameId", "math:mul", "atOnce", 7, "firstMistakes", 2, "repeatMistakes", 1), auth).status());
        assertEquals("plan_required", call("GET", "/api/parent/quality?childId=" + child, null, auth).text("error"));
        assertEquals(1, limits.get("children").asInt());
        assertEquals(200, asAdmin("PUT", "/api/admin/users", Map.of("parentId", id, "plan", "max")).status());
        assertTrue(call("GET", "/api/state", null, auth).body().at("/limits/children").isNull(), "Max has room for any number of children");
        JsonNode row = call("GET", "/api/parent/quality?childId=" + child, null, auth).body().at("/rows/0");
        assertEquals(7, row.get("atOnce").asInt(), row.toString());
        assertEquals(1, row.get("repeatMistakes").asInt());
      } finally {
        java.util.Map<String, Object> back = new java.util.HashMap<>();
        for (String game : List.of("history:dinosaurs", "math:add", "math:sub")) back.put(game, null);
        asAdmin("PUT", "/api/admin/plans-config", Map.of("plans", Map.of("free", Map.of("games", back))));
      }
    });
  }

  /** The weekly digests Resend was given for one address. */
  private static List<JsonNode> digestsTo(String to) {
    return mailed.stream().filter((m) -> m.at("/to/0").asText().equals(to) && m.at("/template/id").asText().startsWith("digest-")).toList();
  }


  @Test
  @Order(32)
  void aLetterToHelloIsKeptInItsConversationAndTheOwnerAnswersFromHello() throws Exception {
    String event = "{\"type\":\"email.received\",\"created_at\":\"2026-11-20T18:00:00Z\",\"data\":{\"email_id\":\"rcv_1\",\"from\":\"mama@example.com\",\"to\":[\"hello@pulsarkids.com\"],\"subject\":\"Питання про звіт\"}}";
    String id = "msg_1";
    String ts = String.valueOf(System.currentTimeMillis() / 1000);
    // Unsigned, wrongly signed or stale: refused.
    assertEquals(400, call("POST", "/api/mail/inbound", event).status());
    assertEquals(400, call("POST", "/api/mail/inbound", event, "svix-id", id, "svix-timestamp", ts, "svix-signature", "v1,AAAA").status());
    String stale = String.valueOf(System.currentTimeMillis() / 1000 - 3600);
    assertEquals(400, call("POST", "/api/mail/inbound", event, "svix-id", id, "svix-timestamp", stale,
        "svix-signature", com.pulsarkids.api.mail.core.WebhookSignature.sign(INBOUND_SECRET, id, stale, event)).status());

    String signature = "v0,ignored " + com.pulsarkids.api.mail.core.WebhookSignature.sign(INBOUND_SECRET, id, ts, event);
    Answer kept = call("POST", "/api/mail/inbound", event, "svix-id", id, "svix-timestamp", ts, "svix-signature", signature);
    assertEquals(200, kept.status(), kept.body().toString());
    assertTrue(kept.body().get("kept").asBoolean());
    assertFalse(call("POST", "/api/mail/inbound", event, "svix-id", id, "svix-timestamp", ts, "svix-signature", signature).body().get("kept").asBoolean(), "told twice, kept once");

    JsonNode threads = asAdmin("GET", "/api/admin/mail?part=threads", null).body();
    assertTrue(threads.get("unread").asInt() >= 1);
    JsonNode mama = null;
    for (JsonNode t : threads.get("threads")) if (t.get("address").asText().equals("mama@example.com")) mama = t;
    assertNotNull(mama, threads.toString());
    assertEquals(1, mama.get("in").asInt());
    assertEquals(1, mama.get("unread").asInt());

    // The conversation also holds what this person wrote earlier through the site's form (forwarded to the owner).
    JsonNode letters = asAdmin("GET", "/api/admin/mail?address=Mama@Example.com", null).body().get("conversation");
    JsonNode received = null;
    for (JsonNode l : letters) if (l.get("direction").asText().equals("in")) received = l;
    assertNotNull(received, letters.toString());
    assertEquals("Дякуємо за звіт! А можна щодня?", received.get("text").asText());
    assertEquals("photo.jpg", received.at("/attachments/0/filename").asText());
    int before = letters.size();

    // The owner answers from «Пошта»: from hello@, recorded in the same conversation, the letter read.
    assertTrue(asAdmin("POST", "/api/admin/mail", Map.of("action", "answer", "address", "mama@example.com", "subject", "Питання про звіт", "text", "Поки що раз на тиждень 🙂")).body().get("queued").asBoolean());
    JsonNode sent = mailed.get(mailed.size() - 1);
    assertEquals("mama@example.com", sent.at("/to/0").asText());
    assertEquals("Pulsar Kids <hello@pulsarkids.com>", sent.get("from").asText());
    assertEquals("Re: Питання про звіт", sent.get("subject").asText());
    letters = asAdmin("GET", "/api/admin/mail?address=mama@example.com", null).body().get("conversation");
    assertEquals(before + 1, letters.size());
    JsonNode answer = letters.get(letters.size() - 1);
    assertEquals("out", answer.get("direction").asText());
    assertEquals("answer", answer.get("kind").asText());
    for (JsonNode l : letters) if (l.get("direction").asText().equals("in")) assertFalse(l.get("readAt").isNull(), "answered — read");

    // Every letter of ours is in the journal too: the digest sent earlier sits in its family's conversation.
    JsonNode digest = asAdmin("GET", "/api/admin/mail?address=digest@example.com", null).body().get("conversation");
    assertTrue(digest.size() >= 1);
    assertEquals("digest", digest.get(0).get("kind").asText());
    assertEquals("hello@pulsarkids.com", digest.get(0).get("ours").asText());
  }

  private static String kidSave(String id, String name) {
    return ("{'state': {'activeChildId': '" + id + "', 'children': [{ 'id': '" + id + "', 'profile': { 'name': '" + name + "', 'gender': 'boy' } }] } }").replace('\'', '"');
  }

  @Test
  @Order(33)
  void aFriendsGiftOpensWhenTheInvitedFamilySignsUp() throws Exception {
    Answer inviter = call("POST", "/api/auth/login", Map.of("email", "vasyl-mama@example.com", "create", true));
    String[] auth = {"Authorization", "Bearer " + inviter.text("token")};
    assertEquals(200, call("PUT", "/api/state", kidSave("vasyl", "Василько"), auth).status());
    assertEquals(0, call("GET", "/api/v1/play/referrals?childId=vasyl", null, auth).body().get("gifts").size(), "every gift locked");
    assertEquals("child_not_found", call("GET", "/api/v1/play/referrals?childId=somebody-else", null, auth).text("error"));
    assertEquals("invalid_referral", call("POST", "/api/v1/play/referrals/send", Map.of("childId", "vasyl", "planet", 9, "slot", 1, "channel", "copy_link"), auth).text("error"));
    assertEquals("invalid_referral", call("POST", "/api/v1/play/referrals/send", Map.of("childId", "vasyl", "planet", 1, "slot", 2, "channel", "email", "recipientEmail", "nope"), auth).text("error"));

    // By email: the letter waits in the outbox, written in the child's language, with a way out for a family that is no client.
    Answer byMail = call("POST", "/api/v1/play/referrals/send", Map.of("childId", "vasyl", "planet", 1, "slot", 2, "channel", "email", "recipientName", "Степанко",
        "recipientCall", "Степанку", "recipientEmail", "Friend@Example.com", "giftName", "Вітрова арфа", "lang", "uk"), auth);
    assertEquals(200, byMail.status(), byMail.body().toString());
    String first = byMail.text("token");
    assertTrue(byMail.text("url").endsWith("/parent-login?ref=" + first));
    outbox.dispatch(java.time.Instant.now());
    JsonNode invitation = mailed.stream().filter((m) -> m.at("/to/0").asText().equals("friend@example.com")).findFirst().orElseThrow();
    assertEquals("🚀 Василько запрошує вас у Pulsar Kids — допоможіть відкрити «Вітрова арфа»!", invitation.get("subject").asText());
    assertTrue(invitation.get("text").asText().contains("ref=" + first));
    assertTrue(invitation.get("text").asText().contains("Привіт, Степанку!"));
    assertTrue(invitation.at("/headers/List-Unsubscribe").asText().contains("?e=friend%40example.com&s="));
    assertEquals(json("[{'planet':1,'slot':2,'state':'invite_sent','recipientName':'Степанко'}]"), call("GET", "/api/v1/play/referrals?childId=vasyl", null, auth).body().get("gifts"));

    // «Надіслати ще раз»: a new link; the old one no longer counts (signing up by it is still allowed).
    String second = call("POST", "/api/v1/play/referrals/send", Map.of("childId", "vasyl", "planet", 1, "slot", 2, "channel", "copy_link", "lang", "uk"), auth).text("token");
    assertEquals(json("{'valid':false,'expired':true,'childName':'Василько'}"), call("GET", "/api/referrals/invite?ref=" + first, null).body());
    assertEquals(json("{'valid':true,'expired':false,'childName':'Василько'}"), call("GET", "/api/referrals/invite?ref=" + second, null).body());
    Answer late = call("POST", "/api/auth/login", Map.of("email", "late@example.com", "create", true, "ref", first));
    assertEquals(200, late.status());
    assertFalse(late.body().get("referral").asBoolean());

    // Before the invited family signs up, the gift cannot be opened.
    assertEquals("referral_not_ready", call("POST", "/api/v1/play/referrals/claim", Map.of("childId", "vasyl", "planet", 1, "slot", 2), auth).text("error"));
    // The invited family signs up by the new link: the gift is ready at once — no child's profile is needed (2026-11-21).
    Answer friend = call("POST", "/api/auth/login", Map.of("email", "stepan-tato@example.com", "create", true, "ref", second));
    assertTrue(friend.body().get("referral").asBoolean());
    assertEquals("ready", call("GET", "/api/v1/play/referrals?childId=vasyl", null, auth).body().at("/gifts/0/state").asText());

    // The child opens it — from the child's own session too.
    String childToken = call("POST", "/api/auth/child-login", Map.of("childId", "vasyl"), auth).text("token");
    JsonNode opened = call("POST", "/api/v1/play/referrals/claim", Map.of("planet", 1, "slot", 2), "Authorization", "Bearer " + childToken).body();
    assertEquals("placed", opened.at("/gifts/0/state").asText(), opened.toString());

    JsonNode admin = asAdmin("GET", "/api/admin/referrals", null).body();
    assertEquals(2, admin.at("/counts/total").asInt());
    assertEquals(1, admin.at("/counts/claimed").asInt());
    assertEquals(1, admin.at("/counts/expired").asInt());
    assertEquals("stepan-tato@example.com", admin.at("/referrals/0/invitedEmail").asText());
    assertEquals("vasyl-mama@example.com", admin.at("/referrals/0/inviterEmail").asText());

    // The friend asks for no more letters: the next invitation to that address is not mailed.
    String stop = com.pulsarkids.api.mail.core.MailTokens.signAddress("friend@example.com");
    assertEquals(401, call("POST", "/api/mail/unsubscribe?e=friend%40example.com&s=AAAA", "").status());
    assertTrue(call("POST", "/api/mail/unsubscribe?e=friend%40example.com&s=" + java.net.URLEncoder.encode(stop, StandardCharsets.UTF_8), "").body().get("stopped").asBoolean());
    long before = mailedOrQueuedAll("friend@example.com");
    call("POST", "/api/v1/play/referrals/send", Map.of("childId", "vasyl", "planet", 2, "slot", 1, "channel", "email", "recipientEmail", "friend@example.com", "giftName", "x", "lang", "uk"), auth);
    assertEquals(before, mailedOrQueuedAll("friend@example.com"));
  }

  private long mailedOrQueuedAll(String to) throws Exception {
    long n = 0;
    for (JsonNode l : asAdmin("GET", "/api/admin/mail", null).body().get("letters")) if (l.get("to").asText().equals(to)) n++;
    return n;
  }
}
