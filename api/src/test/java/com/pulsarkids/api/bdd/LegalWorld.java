package com.pulsarkids.api.bdd;

import com.pulsarkids.api.model.account.AccountFields;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.mail.service.delivery.MailOutbox;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.support.StubPerks;
import com.pulsarkids.api.support.TestEnv;
import com.pulsarkids.api.http.Routes;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.jdbc.core.JdbcTemplate;

/** What the letters of the service need in a scenario: families, plans, and a stand-in for Resend. */
final class LegalWorld {
  private static final HttpClient HTTP = HttpClient.newHttpClient();

  final List<JsonNode> letters = new CopyOnWriteArrayList<>();
  final Map<String, Integer> ids = new HashMap<>();
  final Map<String, String> tokens = new HashMap<>();
  private final Map<String, String> before = new HashMap<>();
  private final JdbcTemplate db;
  private final int port;
  /** Brevo's mail on this machine. */
  private com.pulsarkids.api.support.BrevoMailStub brevo;
  boolean refusing;
  int status;

  LegalWorld(JdbcTemplate db, int port) throws Exception {
    this.db = db;
    this.port = port;
    StubPerks.on = true;
    StubPerks.trialDays = 7;
    com.pulsarkids.api.support.StubDemoTerms.days = null;
    StubPerks.TIERS.clear();
    // Only this scenario's families and letters: others left by earlier scenarios would be told too.
    db.update("DELETE FROM wk_mail_outbox");
    brevo = com.pulsarkids.api.support.BrevoMailStub.start(letters::add, () -> refusing);
    for (String name : List.of("BREVO_API_KEY", "BREVO_ENDPOINT", "MAIL_DAILY_LIMIT")) before.put(name, Env.get(name));
    Env.set("BREVO_API_KEY", "xkeysib-test");
    Env.set("MAIL_DAILY_LIMIT", "10000");
    Env.set("BREVO_ENDPOINT", brevo.endpoint());
  }

  void close() {
    StubPerks.on = false;
    StubPerks.trialDays = 7;
    com.pulsarkids.api.support.StubDemoTerms.days = null;
    StubPerks.TIERS.clear();
    brevo.stop();
    before.forEach(Env::set);
    db.update("DELETE FROM wk_settings WHERE key IN ('inactive', 'notices')");
    ids.values().forEach((id) -> db.update("DELETE FROM wk_parents WHERE id = ?", id));
    db.update("DELETE FROM wk_mail_outbox");
  }

  JsonNode send(String method, String path, Object body, String token) throws Exception {
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
        .header("Content-Type", "application/json").header("x-admin-key", TestEnv.ADMIN_KEY).header("Accept-Language", "uk")
        .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(Json.write(body)));
    if (token != null) request.header("Authorization", "Bearer " + token);
    HttpResponse<String> res = HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString());
    status = res.statusCode();
    return res.body().isEmpty() ? Json.object() : Json.parse(res.body());
  }

  int family(String name, PlanTier tier, String lang) throws Exception {
    JsonNode in = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, name + "-" + UUID.randomUUID() + "@example.com", AccountFields.CREATE, true), null);
    int id = in.at("/user/id").asInt();
    ids.put(name, id);
    tokens.put(name, in.get("token").asText());
    StubPerks.TIERS.put(id, tier);
    db.update("UPDATE wk_parents SET lang = ? WHERE id = ?", lang, id);
    return id;
  }

  String emailOf(int id) {
    return db.queryForObject("SELECT email FROM wk_parents WHERE id = ?", String.class, id);
  }

  List<JsonNode> to(int id) {
    String email = emailOf(id);
    return letters.stream().filter((l) -> email.equals(l.at("/to/0").asText())).toList();
  }

  void deliver(MailOutbox outbox) {
    // A refused letter waits for its next try: the clock goes on until every try is made.
    Instant at = Instant.now().plusSeconds(1);
    for (int i = 0; i < 40; i++) {
      outbox.dispatch(at);
      at = at.plusSeconds(3 * 3600);
    }
  }
}
