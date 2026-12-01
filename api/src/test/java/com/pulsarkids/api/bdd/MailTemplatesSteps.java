package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Env;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Vars;
import com.pulsarkids.api.http.Headers;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.support.TestEnv;
import com.sun.net.httpserver.HttpServer;
import io.cucumber.java.After;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.boot.test.web.server.LocalServerPort;

/** The steps of docs/specs/features/admin-mail-templates.feature (@api): Resend is a stand-in on this machine. */
public class MailTemplatesSteps {
  private static final HttpClient HTTP = HttpClient.newHttpClient();
  @LocalServerPort
  int port;
  private final Map<String, String> before = new HashMap<>();
  private final List<String> aliases = new ArrayList<>();
  private HttpServer resend;
  private volatile boolean refusing;
  private JsonNode answer;

  private static void reply(com.sun.net.httpserver.HttpExchange exchange, int status, Object body) throws java.io.IOException {
    byte[] bytes = Json.write(body).getBytes(StandardCharsets.UTF_8);
    exchange.getResponseHeaders().add("Content-Type", "application/json");
    exchange.sendResponseHeaders(status, bytes.length);
    exchange.getResponseBody().write(bytes);
    exchange.close();
  }

  private static Map<String, Object> template(String alias) {
    return Json.map("id", "id-" + alias, "alias", alias, "name", "Pulsar Kids — " + alias, "status", "published",
        "updated_at", "2026-12-01 10:00:00+00", "published_at", "2026-12-01 10:00:00+00");
  }

  private void remember(String name) {
    if (!before.containsKey(name)) before.put(name, Env.get(name));
  }

  @Given("у Resend лежать шаблони {string}")
  public void templates(String list) throws Exception {
    aliases.addAll(List.of(list.split(", ")));
    resend = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    resend.createContext("/templates", (exchange) -> {
      if (refusing || !("Bearer re_full_key").equals(exchange.getRequestHeaders().getFirst("Authorization"))) {
        reply(exchange, 401, Json.map("message", "restricted key"));
        return;
      }
      String path = exchange.getRequestURI().getPath();
      if (path.equals("/templates")) {
        reply(exchange, 200, Json.map("object", "list", "has_more", false, "data", aliases.stream().map(MailTemplatesSteps::template).toList()));
        return;
      }
      String id = path.substring("/templates/".length());
      String alias = aliases.stream().filter((one) -> id.equals("id-" + one) || id.equals(one)).findFirst().orElse(null);
      if (alias == null) {
        reply(exchange, 404, Json.map("message", "not found"));
        return;
      }
      Map<String, Object> one = template(alias);
      one.put("subject", "Тиждень у Pulsar Kids");
      one.put("html", "<p>{{{INTRO}}}</p><a href=\"{{{MANAGE_URL}}}\">x</a>");
      one.put("text", "{{{INTRO}}}");
      one.put("variables", List.of(Json.map("key", "INTRO", "type", "string"), Json.map("key", "MANAGE_URL", "type", "string")));
      reply(exchange, 200, one);
    });
    resend.start();
    remember(Vars.RESEND_ADMIN_KEY);
    remember(Vars.RESEND_TEMPLATES_ENDPOINT);
    Env.set(Vars.RESEND_ADMIN_KEY, "re_full_key");
    Env.set(Vars.RESEND_TEMPLATES_ENDPOINT, "http://127.0.0.1:" + resend.getAddress().getPort() + "/templates");
  }

  @Given("на сервері немає ключа Resend з повним доступом")
  public void noKey() {
    remember(Vars.RESEND_ADMIN_KEY);
    Env.set(Vars.RESEND_ADMIN_KEY, "");
  }

  @Given("Resend не віддає шаблони")
  public void refuses() {
    refusing = true;
  }

  private JsonNode get(String query, boolean asOwner) throws Exception {
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + MailRoutes.ADMIN_TEMPLATES + query)).GET();
    if (asOwner) request.header(Headers.ADMIN_KEY, TestEnv.ADMIN_KEY);
    HttpResponse<String> res = HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString());
    return res.body().isEmpty() ? Json.object() : Json.parse(res.body());
  }

  @When("власник відкриває шаблони")
  public void list() throws Exception {
    answer = get("", true);
  }

  @When("власник відкриває шаблон {string}")
  public void one(String alias) throws Exception {
    answer = get("?id=" + URLEncoder.encode("id-" + alias, StandardCharsets.UTF_8), true);
  }

  @When("шаблони відкриває хтось без ключа адмінки")
  public void stranger() throws Exception {
    answer = get("", false);
  }

  @Then("він бачить {int} шаблони")
  public void count(int n) {
    assertEquals(n, answer.path("templates").size(), answer.toString());
  }

  private JsonNode find(String alias) {
    for (JsonNode one : answer.path("templates")) if (alias.equals(one.path("alias").asText())) return one;
    throw new AssertionError("no template " + alias + ": " + answer);
  }

  @Then("шаблон {string} має тип {string} і мову {string}")
  public void kindAndLang(String alias, String kind, String lang) {
    JsonNode one = find(alias);
    assertEquals(kind, one.path("kind").asText());
    assertEquals(lang, one.path("lang").asText());
  }

  @Then("шаблон {string} має тип {string} і не має мови")
  public void noLang(String alias, String kind) {
    JsonNode one = find(alias);
    assertEquals(kind, one.path("kind").asText());
    assertTrue(one.path("lang").isNull() || one.path("lang").isMissingNode(), one.toString());
  }

  @Then("він бачить тему, HTML і змінні {string} цього шаблону")
  public void detail(String variables) {
    assertEquals("Тиждень у Pulsar Kids", answer.path("subject").asText(), answer.toString());
    assertTrue(answer.path("html").asText().contains("{{{INTRO}}}"));
    List<String> names = new ArrayList<>();
    answer.path("variables").forEach((one) -> names.add(one.asText()));
    assertEquals(List.of(variables.split(", ")), names);
  }

  @Then("відповідь {string}")
  public void refusal(String code) {
    assertEquals(code, answer.path("error").asText(), answer.toString());
    assertFalse(answer.has("templates"));
  }

  @After(value = "@api", order = 160)
  public void end() {
    if (resend != null) resend.stop(0);
    resend = null;
    before.forEach(Env::set);
    before.clear();
    aliases.clear();
    refusing = false;
  }
}
