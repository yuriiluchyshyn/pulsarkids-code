package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.env.Vars;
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
  private HttpServer brevo;
  private volatile boolean refusing;
  private JsonNode answer;

  private static void reply(com.sun.net.httpserver.HttpExchange exchange, int status, Object body) throws java.io.IOException {
    byte[] bytes = Json.write(body).getBytes(StandardCharsets.UTF_8);
    exchange.getResponseHeaders().add("Content-Type", "application/json");
    exchange.sendResponseHeaders(status, bytes.length);
    exchange.getResponseBody().write(bytes);
    exchange.close();
  }

  /** A template as Brevo lists it: `id` a number, `name` what our scripts call it. */
  private Map<String, Object> template(String name) {
    boolean server = SERVER.contains(name);
    boolean plain = name.equals(PLAIN);
    String prefix = name.equals("WEEKLY_REPORT-digest") ? "WEEK_" : "E0_";
    String subject = plain ? "Стара тема" : server ? byLang("params.LANG", SUBJECTS::get) : "{{ contact." + prefix + "SUBJECT }}";
    Map<String, Object> one = Json.map("id", (long) aliases.indexOf(name) + 1, "name", name, "subject", subject, "isActive", true,
        "modifiedAt", "2026-12-01T10:00:00.000Z");
    String html = plain ? "<p>{{ params.INTRO | safe }}</p>"
        : name.startsWith("ENGAGEMENT-day-one") ? AUTO_HTML
        : server ? byLang("params.LANG", (lang) -> "<p>" + lang.toUpperCase() + " {{ params.INTRO | safe }}</p><a href=\"{{ params.MANAGE_URL | safe }}\">x</a>")
        : byLang("contact.MAIL_LANG", (lang) -> "<p>" + lang.toUpperCase() + " {{ contact." + prefix + "INTRO | safe }}</p><a href=\"{{ contact.MANAGE_URL | safe }}\">x</a>");
    one.put("htmlContent", html);
    return one;
  }

  /** The letters the server sends (their language by `params.LANG`); `old-template` — one of before, of one language. */
  private static final List<String> SERVER = List.of("WITHDRAWAL-receipt", "LOCKED_GAMES-evening", "INACTIVE-account-deletion", "NOTICE-terms-change");
  private static final String PLAIN = "old-template";
  private static final Map<String, String> SUBJECTS = Map.of("pl", "Temat", "en", "Subject", "uk", "Тема");

  /** A template's three languages as `scripts/brevo-templates.mjs` puts them: Polish, English, else Ukrainian. */
  private static String byLang(String by, java.util.function.Function<String, String> part) {
    return "{% if " + by + " == \"pl\" %}" + part.apply("pl") + "{% elif " + by + " == \"en\" %}" + part.apply("en") + "{% else %}" + part.apply("uk") + "{% endif %}";
  }

  /** An automation's template holds a day's played and new letters, chosen by PLAYED, each in three languages. */
  private static final String AUTO_HTML = "{% if contact.PLAYED %}"
      + "{% if contact.MAIL_LANG == \"pl\" %}<p>PL {{ contact.E1_INTRO_P | safe }}</p>"
      + "{% elif contact.MAIL_LANG == \"en\" %}<p>EN played {{ contact.E1_INTRO_P | safe }}</p>"
      + "{% else %}<p>UK {{ contact.E1_INTRO_P | safe }}</p>{% endif %}"
      + "{% else %}"
      + "{% if contact.MAIL_LANG == \"pl\" %}<p>PL {{ contact.E1_INTRO_N | safe }}</p>"
      + "{% elif contact.MAIL_LANG == \"en\" %}<p>EN {{ contact.E1_INTRO_N | safe }}</p><a href=\"{{ contact.E1_BUTTON_URL | safe }}\">x</a>"
      + "{% else %}<p>UK {{ contact.E1_INTRO_N | safe }}</p>{% endif %}"
      + "{% endif %}";

  private void remember(String name) {
    if (!before.containsKey(name)) before.put(name, Env.get(name));
  }

  @Given("у Brevo лежать шаблони {string}")
  public void templates(String list) throws Exception {
    aliases.addAll(List.of(list.split(", ")));
    brevo = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    brevo.createContext("/v3/smtp/templates", (exchange) -> {
      if (refusing || !"xkeysib-full".equals(exchange.getRequestHeaders().getFirst("api-key"))) {
        reply(exchange, 401, Json.map("message", "Key not found"));
        return;
      }
      String path = exchange.getRequestURI().getPath();
      if (path.equals("/v3/smtp/templates")) {
        reply(exchange, 200, Json.map("count", aliases.size(), "templates", aliases.stream().map(this::template).toList()));
        return;
      }
      String id = path.substring("/v3/smtp/templates/".length());
      String name = aliases.stream().filter((one) -> id.equals(String.valueOf(aliases.indexOf(one) + 1))).findFirst().orElse(null);
      if (name == null) {
        reply(exchange, 404, Json.map("message", "Template ID does not exist"));
        return;
      }
      reply(exchange, 200, template(name));
    });
    brevo.start();
    remember(Vars.BREVO_API_KEY);
    remember(Vars.BREVO_ENDPOINT);
    Env.set(Vars.BREVO_API_KEY, "xkeysib-full");
    Env.set(Vars.BREVO_ENDPOINT, "http://127.0.0.1:" + brevo.getAddress().getPort() + "/v3");
  }

  @Given("на сервері немає ключа Brevo")
  public void noKey() {
    remember(Vars.BREVO_API_KEY);
    Env.set(Vars.BREVO_API_KEY, "");
  }

  @Given("Brevo не віддає шаблони")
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
    String id = null;
    for (JsonNode row : get("", true).path("templates")) if (alias.equals(row.path("alias").asText())) id = row.path("id").asText();
    assertNotNull(id, "no template " + alias);
    answer = get("?id=" + URLEncoder.encode(id, StandardCharsets.UTF_8), true);
  }

  @Then("він бачить англійську частину зі змінними {string}")
  public void englishPart(String variables) {
    String html = answer.path("html").asText();
    assertTrue(html.startsWith("<p>EN {{{INTRO}}}</p>"), html);
    assertFalse(html.contains("PL ") || html.contains("UK ") || html.contains("played") || html.contains("{%"), html);
    List<String> names = new ArrayList<>();
    answer.path("variables").forEach((one) -> names.add(one.asText()));
    assertEquals(List.of(variables.split(", ")), names);
  }

  @When("шаблони відкриває хтось без ключа адмінки")
  public void stranger() throws Exception {
    answer = get("", false);
  }

  @Then("він бачить {int} шаблони/шаблонів")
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

  @Then("він бачить тему {string}, HTML і змінні {string} цього шаблону")
  public void detail(String subject, String variables) {
    assertEquals(subject, answer.path("subject").asText(), answer.toString());
    assertFalse(answer.path("html").asText().contains("{%"), answer.toString());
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
    if (brevo != null) brevo.stop(0);
    brevo = null;
    before.forEach(Env::set);
    before.clear();
    aliases.clear();
    refusing = false;
  }
}
