package com.pulsarkids.api.bdd;

import com.pulsarkids.api.model.account.AccountFields;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.http.Routes;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import javax.sql.DataSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;

/**
 * The steps of docs/specs/features/one-game-session.feature that run against the API (@api): one game of a child
 * at a time (`POST /api/game-session`, a game's save `scope: game`), the silence after which the game is free
 * (the lock's last word moved back in the database instead of waiting), «Вийти на всіх пристроях», and the
 * cabinet's save that never changes a child's play (`scope: cabinet`).
 *
 * A device is a session token and a tab id: a phone signs in as the child (nickname + PIN), the tablet and the
 * laptop as the parents.
 */
public class OneGameSteps {
  private static final HttpClient HTTP = HttpClient.newHttpClient();
  private static final AtomicInteger FAMILIES = new AtomicInteger();
  private static final String PIN = "2468";

  @LocalServerPort
  int port;

  @Autowired
  DataSource dataSource;

  private record Device(String token, String sessionId) {}

  private record Answer(int status, JsonNode body) {}

  private String email;
  private final Map<String, String> childIds = new HashMap<>();
  private final Map<String, String> nicknames = new HashMap<>();
  private final Map<String, Device> devices = new HashMap<>();
  private final Map<String, Answer> last = new HashMap<>();
  /** What each child's last taken save said it had done. */
  private final Map<String, Integer> tasks = new HashMap<>();
  /** The cabinet tab opened before the child played: the copy it holds and the version it loaded. */
  private JsonNode cabinetCopy;
  private long cabinetVersion;

  // ---------------------------------------------------------------------------

  @Given("в родині є діти Дем'ян і Оля")
  public void aFamily() throws Exception {
    int n = FAMILIES.incrementAndGet();
    String tag = n + "_" + UUID.randomUUID().toString().substring(0, 6);
    email = "one-game-" + tag + "@example.com";
    String parent = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email, AccountFields.CREATE, true), null).body().get("token").asText();
    devices.put("планшет", new Device(parent, UUID.randomUUID().toString()));
    for (String name : List.of("Дем'ян", "Оля")) {
      String id = (name.startsWith("Д") ? "dem_" : "olia_") + tag;
      childIds.put(name, id);
      nicknames.put(name, id);
      tasks.put(name, 0);
    }
    List<Object> kids = List.of(
        Map.of("id", childIds.get("Дем'ян"), "profile", Map.of("name", "Дем'ян", "nickname", nicknames.get("Дем'ян"), "pin", PIN)),
        Map.of("id", childIds.get("Оля"), "profile", Map.of("name", "Оля", "nickname", nicknames.get("Оля"), "pin", PIN)));
    Answer saved = send("PUT", Routes.STATE, Map.of("state", Map.of("activeChildId", childIds.get("Дем'ян"), "children", kids)), parent);
    assertEquals(200, saved.status(), saved.body().toString());
  }

  /** «на телефоні А» and «телефон А» are one device. */
  private static String norm(String name) {
    return name.strip().replace("телефоні", "телефон").replace("планшеті", "планшет").replace("ноутбуці", "ноутбук");
  }

  /** A phone signed in as the child, or the parents' tablet / laptop. */
  private Device device(String name, String child) throws Exception {
    name = norm(name);
    Device known = devices.get(name);
    if (known != null) return known;
    String token = name.startsWith("телефон")
        ? send("POST", Routes.AUTH_CHILD_LOGIN, Map.of("identifier", nicknames.get(child), "pin", PIN), null).body().get("token").asText()
        : send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email), null).body().get("token").asText();
    Device made = new Device(token, UUID.randomUUID().toString());
    devices.put(name, made);
    return made;
  }

  private Answer claim(String deviceName, String child) throws Exception {
    deviceName = norm(deviceName);
    Device d = device(deviceName, child);
    Answer answer = send("POST", Routes.GAME_SESSION, Map.of(Fields.SESSION_ID, d.sessionId(), Fields.CHILD_ID, childIds.get(child)), d.token());
    last.put(deviceName, answer);
    return answer;
  }

  /** A game's save of the child's play from this device: `done` tasks, «Додавання» on step 4, «Віднімання» on 2, a star. */
  private Answer saveGame(String deviceName, String child, int done) throws Exception {
    deviceName = norm(deviceName);
    Device d = device(deviceName, child);
    Map<String, Object> kid = Map.of("id", childIds.get(child), "tasksCompleted", done, "artifacts", done,
        "progress", Map.of("math:add", 4, "math:sub", 2), "treasures", List.of("galaxy:shootingstar"));
    Map<String, Object> body = Map.of("scope", "game", Fields.CHILD_ID, childIds.get(child), Fields.SESSION_ID, d.sessionId(),
        "state", Map.of("activeChildId", childIds.get(child), "children", List.of(kid)));
    Answer answer = send("PUT", Routes.STATE, body, d.token());
    if (answer.status() == 200) tasks.put(child, done);
    return answer;
  }

  private JsonNode childOnServer(String child) throws Exception {
    for (JsonNode c : send("GET", Routes.STATE, null, device("планшет", null).token()).body().at("/state/children")) {
      if (childIds.get(child).equals(c.path("id").asText())) return c;
    }
    throw new AssertionError(child + " is not on the server");
  }

  /** The lock's last word moved back by `seconds`, as if the device had been silent that long. */
  private void silence(String child, int seconds) throws Exception {
    try (Connection conn = dataSource.getConnection();
        PreparedStatement update = conn.prepareStatement("UPDATE wk_game_locks SET seen_at = seen_at - make_interval(secs => ?) WHERE child_id = ?")) {
      update.setInt(1, seconds);
      update.setString(2, childIds.get(child));
      update.executeUpdate();
    }
  }

  // ---------------------------------------------------------------------------

  @Given("^(Дем'ян|Оля) грає на (.+)$")
  public void plays(String child, String deviceName) throws Exception {
    Answer claimed = claim(deviceName, child);
    assertEquals(200, claimed.status(), claimed.body().toString());
    Answer saved = saveGame(deviceName, child, tasks.get(child) + 3);
    assertEquals(200, saved.status(), saved.body().toString());
  }

  @When("^через (\\d+) секунд (Дем'ян|Оля) входить у гру на (.+)$")
  public void entersAfter(int seconds, String child, String deviceName) throws Exception {
    silence(child, seconds);
    claim(deviceName, child);
  }

  @When("^(Дем'ян|Оля) входить у (?:свою )?гру на (.+)$")
  public void enters(String child, String deviceName) throws Exception {
    claim(deviceName, child);
  }

  @When("батьки на планшеті вибирають Дем'яна у «Хто грає?»")
  public void parentsPickTheChild() throws Exception {
    claim("планшет", "Дем'ян");
  }

  @Then("^(.+) показує «(.+)»$")
  public void shows(String deviceName, String text) throws Exception {
    Answer answer = last.get(norm(deviceName));
    assertEquals(ApiError.GAME_BUSY.getCode(), answer.body().path(Fields.ERROR).asText(null), answer.body().toString());
    assertEquals(text, answer.body().path("message").asText());
  }

  @Then("^(.+) не може записати прогрес (Дем'яна|Олі)$")
  public void cannotSave(String deviceName, String whose) throws Exception {
    String child = whose.equals("Дем'яна") ? "Дем'ян" : "Оля";
    Answer refused = saveGame(deviceName, child, 999);
    assertEquals(ApiError.GAME_BUSY.getCode(), refused.body().path(Fields.ERROR).asText(null), refused.body().toString());
  }

  @Then("гра на телефоні А триває, а прогрес Дем'яна не змінюється")
  public void theFirstPhonePlaysOn() throws Exception {
    assertEquals(200, claim("телефон А", "Дем'ян").status());
    assertEquals(tasks.get("Дем'ян"), childOnServer("Дем'ян").path("tasksCompleted").asInt());
  }

  @Given("Дем'ян грав на телефоні А і вийшов з гри")
  public void playedAndLeft() throws Exception {
    plays("Дем'ян", "телефон А");
    Device a = device("телефон А", "Дем'ян");
    assertEquals(200, send("POST", Routes.GAME_SESSION + Routes.RELEASE, Map.of(Fields.SESSION_ID, a.sessionId(), Fields.CHILD_ID, childIds.get("Дем'ян")), a.token()).status());
  }

  @Given("Дем'ян грав на телефоні А і закрив браузер, не вийшовши")
  public void playedAndClosed() throws Exception {
    plays("Дем'ян", "телефон А");
  }

  @Then("телефон Б каже, що хтось уже грає")
  public void theSecondPhoneIsTold() {
    assertEquals(ApiError.GAME_BUSY.getCode(), last.get("телефон Б").body().path(Fields.ERROR).asText(null));
  }

  @Then("телефон Б відкриває гру")
  public void theSecondPhoneOpens() {
    assertEquals(200, last.get("телефон Б").status(), last.get("телефон Б").body().toString());
  }

  @Given("Дем'ян грав на телефоні А, телефон А мовчав 1 хвилину, і Дем'ян почав грати на телефоні Б")
  public void theGameMovedOn() throws Exception {
    plays("Дем'ян", "телефон А");
    silence("Дем'ян", 60);
    plays("Дем'ян", "телефон Б");
  }

  @When("телефон А знову оживає")
  public void theFirstPhoneWakes() throws Exception {
    claim("телефон А", "Дем'ян");
  }

  @Then("телефон А дізнається, що гру відкрито на іншому пристрої")
  public void theFirstPhoneIsTold() {
    assertEquals(ApiError.GAME_BUSY.getCode(), last.get("телефон А").body().path(Fields.ERROR).asText(null));
  }

  @Given("кабінет батьків відкрито ще й на ноутбуці")
  public void aLaptop() throws Exception {
    assertEquals(200, send("GET", Routes.STATE, null, device("ноутбук", null).token()).status());
  }

  @When("батьки на планшеті натискають «Вийти на всіх пристроях»")
  public void signOutEverywhere() throws Exception {
    Device tablet = device("планшет", null);
    Answer done = send("POST", Routes.AUTH_LOGOUT_ALL, null, tablet.token());
    assertEquals(200, done.status(), done.body().toString());
    devices.put("планшет", new Device(done.body().get(Fields.TOKEN).asText(), tablet.sessionId()));
  }

  @Then("телефони А і Б і ноутбук повертаються до сторінки входу")
  public void othersAreSignedOut() throws Exception {
    for (String name : List.of("телефон А", "телефон Б", "ноутбук")) {
      assertEquals(401, send("GET", Routes.STATE, null, devices.get(name).token()).status(), name);
    }
  }

  @Then("батьки на планшеті лишаються в кабінеті")
  public void theTabletStays() throws Exception {
    assertEquals(200, send("GET", Routes.STATE, null, device("планшет", null).token()).status());
  }

  @Then("прогрес Дем'яна та Олі збережено до останнього пройденого завдання")
  public void progressKept() throws Exception {
    for (String child : List.of("Дем'ян", "Оля")) assertEquals(tasks.get(child), childOnServer(child).path("tasksCompleted").asInt(), child);
  }

  @Given("батьки відкрили кабінет, коли в Дем'яна було 0 завдань")
  public void anEarlyCabinet() throws Exception {
    Answer loaded = send("GET", Routes.STATE, null, device("планшет", null).token());
    cabinetCopy = loaded.body().get("state");
    cabinetVersion = loaded.body().get("version").asLong();
    assertEquals(0, childOnServer("Дем'ян").path("tasksCompleted").asInt());
  }

  @Given("потім Дем'ян пройшов 104 завдання на телефоні")
  public void playedALot() throws Exception {
    assertEquals(200, claim("телефон А", "Дем'ян").status());
    assertEquals(200, saveGame("телефон А", "Дем'ян", 104).status());
  }

  private JsonNode demianIn(JsonNode state) {
    for (JsonNode c : state.get("children")) if (childIds.get("Дем'ян").equals(c.path("id").asText())) return c;
    throw new AssertionError("no Дем'ян in the copy");
  }

  private void saveCabinet(Map<String, Object> steps) throws Exception {
    Answer saved = send("PUT", Routes.STATE, Map.of("scope", "cabinet", Fields.VERSION, cabinetVersion, AccountFields.STEPS, steps, "state", cabinetCopy), device("планшет", null).token());
    assertEquals(200, saved.status(), saved.body().toString());
  }

  @When("батьки в тій самій вкладці кабінету вимикають звук для Дем'яна і зберігають")
  public void muteFromTheOldTab() throws Exception {
    ((ObjectNode) demianIn(cabinetCopy).get("settings")).put("soundOn", false);
    saveCabinet(Map.of());
  }

  @When("батьки в тій самій вкладці кабінету ставлять Дем'янові «Додавання» на крок 7 і зберігають")
  public void moveAStep() throws Exception {
    ((ObjectNode) demianIn(cabinetCopy).get("progress")).put("math:add", 7);
    saveCabinet(Map.of(childIds.get("Дем'ян"), Map.of("math:add", 7)));
  }

  @Then("у Дем'яна вимкнено звук")
  public void muted() throws Exception {
    assertFalse(childOnServer("Дем'ян").at("/settings/soundOn").asBoolean(true));
  }

  @Then("у Дем'яна 104 завдання, той самий прогрес ігор і ті самі скарби")
  public void playKept() throws Exception {
    JsonNode demian = childOnServer("Дем'ян");
    assertEquals(104, demian.path("tasksCompleted").asInt());
    assertEquals(4, demian.at("/progress/math:add").asInt());
    assertEquals(2, demian.at("/progress/math:sub").asInt());
    boolean star = false;
    for (JsonNode t : demian.get("treasures")) star |= "galaxy:shootingstar".equals(t.asText());
    assertTrue(star, demian.toString());
  }

  @Then("у Дем'яна «Додавання» на кроці 7")
  public void stepMoved() throws Exception {
    assertEquals(7, childOnServer("Дем'ян").at("/progress/math:add").asInt());
  }

  @Then("у Дем'яна 104 завдання і той самий прогрес інших ігор")
  public void restKept() throws Exception {
    JsonNode demian = childOnServer("Дем'ян");
    assertEquals(104, demian.path("tasksCompleted").asInt());
    assertEquals(2, demian.at("/progress/math:sub").asInt());
  }

  // ---------------------------------------------------------------------------

  private Answer send(String method, String path, Object body, String token) throws Exception {
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
        .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body instanceof JsonNode node ? Json.write(node) : Json.write(body)))
        .header("Accept-Language", "uk");
    if (body != null) request.header("Content-Type", "application/json");
    if (token != null) request.header("Authorization", "Bearer " + token);
    HttpResponse<String> res = HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString());
    return new Answer(res.statusCode(), res.body().isEmpty() ? Json.object() : Json.parse(res.body()));
  }
}
