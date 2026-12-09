package com.pulsarkids.api.bdd;

import com.pulsarkids.api.model.account.AccountFields;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.child.ChildLoginService;
import com.pulsarkids.api.service.schema.SchemaService;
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
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import javax.sql.DataSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;

/** The steps of docs/specs/features/child-pin.feature. Every scenario has an address of its own: the limit counts by it. */
public class PinSteps {
  private static final HttpClient HTTP = HttpClient.newHttpClient();

  @LocalServerPort
  int port;

  @Autowired
  DataSource dataSource;

  private record Answer(int status, JsonNode body) {
    String error() {
      return body.path("error").asText();
    }
  }

  private final String tag = UUID.randomUUID().toString().substring(0, 5);
  private String address = randomAddress();
  private String parent;
  private String child;
  private final Map<String, String> ids = new HashMap<>();

  private static String randomAddress() {
    ThreadLocalRandom r = ThreadLocalRandom.current();
    return "10." + r.nextInt(256) + "." + r.nextInt(256) + "." + r.nextInt(1, 255);
  }

  /** The names of the steps in any case: «Марка», «Маркові» — Марко. */
  private String idOf(String name) {
    return ids.get(name.startsWith("Мар") ? "Марко" : name.startsWith("Ол") ? "Оля" : "Ліна");
  }

  private Answer send(String method, String path, Object body, String token) throws Exception {
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
        .header("Content-Type", "application/json").header("X-Forwarded-For", address)
        .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(Json.write(body)));
    if (token != null) request.header("Authorization", "Bearer " + token);
    HttpResponse<String> response = HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString());
    return new Answer(response.statusCode(), Json.MAPPER.readTree(response.body()));
  }

  private static Map<String, Object> kid(String id, String name, String pin) {
    Map<String, Object> profile = new HashMap<>(Map.of("name", name, "nickname", id));
    if (pin != null) profile.put("pin", pin);
    return Map.of("id", id, "profile", profile);
  }

  private Answer signIn(String name, String pin) throws Exception {
    return send("POST", Routes.AUTH_CHILD_LOGIN, Map.of("identifier", idOf(name), "pin", pin), null);
  }

  private Answer tap(String name, String pin) throws Exception {
    return send("POST", Routes.AUTH_CHILD_LOGIN, Map.of("childId", idOf(name), "pin", pin), child);
  }

  private String[] row(String name) throws Exception {
    try (Connection conn = dataSource.getConnection(); PreparedStatement q = conn.prepareStatement("SELECT pin, pin_hash FROM wk_children WHERE id = ?")) {
      q.setString(1, idOf(name));
      try (ResultSet r = q.executeQuery()) {
        r.next();
        return new String[] {r.getString(1), r.getString(2)};
      }
    }
  }

  private void update(String sql, String value, String id) throws Exception {
    try (Connection conn = dataSource.getConnection(); PreparedStatement q = conn.prepareStatement(sql)) {
      q.setString(1, value);
      q.setString(2, id);
      q.executeUpdate();
    }
  }

  /** The cabinet's save, with one child's profile changed. */
  private void cabinet(String name, String field, Object value) throws Exception {
    Answer now = send("GET", Routes.STATE, null, parent);
    for (JsonNode c : now.body().at("/state/children")) {
      if (name != null && c.path("id").asText().equals(idOf(name))) ((ObjectNode) c.get("profile")).set(field, Json.MAPPER.valueToTree(value));
    }
    Answer saved = send("PUT", Routes.STATE, Map.of("scope", "cabinet", "version", now.body().get("version").asLong(), "steps", Map.of(), "state", now.body().get("state")), parent);
    assertEquals(200, saved.status(), saved.body().toString());
  }

  @Given("в родині є Марко з кодом {string}, Оля з кодом {string} і Ліна без коду")
  public void family(String marko, String olia) throws Exception {
    parent = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, "pin-" + tag + "@example.com", AccountFields.CREATE, true), null).body().get("token").asText();
    for (String[] k : new String[][] {{"Марко", "m"}, {"Оля", "o"}, {"Ліна", "l"}}) ids.put(k[0], k[1] + "_" + tag);
    Answer saved = send("PUT", Routes.STATE, Map.of("state", Map.of("activeChildId", idOf("Марко"), "children",
        List.of(kid(idOf("Марко"), "Марко", marko), kid(idOf("Оля"), "Оля", olia), kid(idOf("Ліна"), "Ліна", null)))), parent);
    assertEquals(200, saved.status(), saved.body().toString());
  }

  @Then("кабінет бачить, що в Марка код є, а в Ліни немає")
  public void cabinetKnows() throws Exception {
    JsonNode kids = send("GET", Routes.STATE, null, parent).body().at("/state/children");
    assertTrue(kids.at("/0/profile/hasPin").asBoolean());
    assertFalse(kids.at("/2/profile/hasPin").asBoolean());
  }

  @Then("самого коду в даних немає")
  public void noPinSent() throws Exception {
    String all = send("GET", Routes.STATE, null, parent).body().toString();
    assertFalse(all.contains("1357") || all.contains("\"pin\""), all);
  }

  @Then("в базі немає коду {word} відкритим текстом")
  public void notOpen(String name) throws Exception {
    assertEquals("", row(name)[0]);
    assertTrue(row(name)[1].startsWith("v1."));
  }

  @Then("однакові коди двох дітей у базі різні")
  public void salted() throws Exception {
    cabinet("Оля", "pin", "1357");
    assertNotEquals(row("Марко")[1], row("Оля")[1]);
  }

  @Given("код Олі в базі ще відкритий {string}")
  public void open(String pin) throws Exception {
    update("UPDATE wk_children SET pin = ?, pin_hash = NULL WHERE id = ?", pin, idOf("Оля"));
  }

  @When("сервер запускається")
  public void starts() {
    new SchemaService(dataSource).ensure();
  }

  @Then("{word} входить з кодом {string}")
  public void signsIn(String name, String pin) throws Exception {
    Answer in = signIn(name, pin);
    assertEquals(200, in.status(), in.body().toString());
  }

  @Then("{word} не входить з кодом {string}")
  public void doesNot(String name, String pin) throws Exception {
    assertEquals("invalid_pin", signIn(name, pin).error());
  }

  @When("батьки задають Маркові код {string}")
  public void set(String pin) throws Exception {
    cabinet("Марко", "pin", pin);
  }

  @When("батьки зберігають кабінет, не чіпаючи коду")
  public void saveAsIs() throws Exception {
    cabinet(null, null, null);
  }

  @When("батьки прибирають код Марка")
  public void clear() throws Exception {
    cabinet("Марко", "clearPin", true);
  }

  @Then("за нікнеймом {word} не входить, бо коду немає")
  public void noNickname(String name) throws Exception {
    assertEquals("pin_not_set", signIn(name, "").error());
    assertEquals("pin_not_set", signIn(name, "1357").error());
  }

  @Then("батьки відкривають гру {word} з кабінету")
  public void fromCabinet(String name) throws Exception {
    assertEquals(idOf(name), send("POST", Routes.AUTH_CHILD_LOGIN, Map.of("childId", idOf(name)), parent).body().path("childId").asText());
  }

  @When("хтось п'ять разів вводить чужий код Марка")
  public void fiveTries() throws Exception {
    for (int i = 0; i < ChildLoginService.TRIES_PER_CHILD; i++) assertEquals("invalid_pin", signIn("Марко", "000" + i).error());
  }

  @Then("Марка просять перепочити, навіть із правильним кодом")
  public void waits() throws Exception {
    assertEquals("too_many_pins", signIn("Марко", "1357").error());
  }

  @When("з однієї адреси двадцять разів пробують різні нікнейми")
  public void manyNames() throws Exception {
    for (int i = 0; i < ChildLoginService.TRIES_PER_ADDRESS; i++) {
      assertEquals(404, send("POST", Routes.AUTH_CHILD_LOGIN, Map.of("identifier", "nobody_" + i, "pin", "1111"), null).status());
    }
  }

  @Then("з цієї адреси просять перепочити")
  public void addressWaits() throws Exception {
    assertEquals("too_many_pins", signIn("Марко", "1357").error());
  }

  @Then("з іншої адреси Марко входить")
  public void elsewhere() throws Exception {
    address = randomAddress();
    signsIn("Марко", "1357");
  }

  @When("Марко входить у гру")
  public void markoPlays() throws Exception {
    child = signIn("Марко", "1357").body().get("token").asText();
  }

  @Then("в його даних лише Марко")
  public void onlyOwn() throws Exception {
    JsonNode state = send("GET", Routes.STATE, null, child).body().get("state");
    assertEquals(1, state.get("children").size());
    assertEquals(idOf("Марко"), state.at("/children/0/id").asText());
    assertEquals(idOf("Марко"), state.get("activeChildId").asText());
  }

  @Then("він не може зберегти гру Олі")
  public void notHers() throws Exception {
    String other = idOf("Оля");
    Answer save = send("PUT", Routes.STATE, Map.of("scope", "game", "childId", other, "sessionId", "tab-1", "state", Map.of("children", List.of(kid(other, "Оля", null)))), child);
    assertEquals("invalid_request", save.error());
    assertEquals("invalid_child_profile_id", send("POST", Routes.GAME_SESSION, Map.of("sessionId", "tab-1", "childId", other), child).error());
  }

  @Then("він не може змінити склад родини")
  public void notTheFamily() throws Exception {
    Map<String, Object> alone = Map.of("children", List.of(kid(idOf("Марко"), "Марко", null)));
    assertEquals("parent_only", send("PUT", Routes.STATE, Map.of("state", alone), child).error());
    assertEquals("parent_only", send("PUT", Routes.STATE, Map.of("scope", "cabinet", "state", alone), child).error());
    assertEquals(3, send("GET", Routes.STATE, null, parent).body().at("/state/children").size());
  }

  @Then("на «Хто грає?» видно Марка, Олю й Ліну без їхніх кодів")
  public void players() throws Exception {
    JsonNode players = send("GET", Routes.AUTH_CHILD_LOGIN + Routes.PLAYERS, null, child).body().get("players");
    List<String> names = new ArrayList<>();
    players.forEach((p) -> names.add(p.get("name").asText() + p.get("hasPin").asBoolean()));
    assertEquals(List.of("Маркоtrue", "Оляtrue", "Лінаfalse"), names);
    assertFalse(players.toString().contains("v1."));
  }

  @Then("він переходить у профіль Олі з кодом {string}")
  public void switches(String pin) throws Exception {
    assertEquals(idOf("Оля"), tap("Оля", pin).body().path("childId").asText());
  }

  @Then("не переходить у профіль Олі з кодом {string}")
  public void doesNotSwitch(String pin) throws Exception {
    assertEquals("invalid_pin", tap("Оля", pin).error());
  }

  @Then("переходить у профіль Ліни без коду")
  public void switchesFreely() throws Exception {
    assertEquals(idOf("Ліна"), tap("Ліна", "").body().path("childId").asText());
  }
}
