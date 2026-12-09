package com.pulsarkids.api.support;

import com.pulsarkids.api.core.brevo.BrevoTemplates;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.common.json.Json;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.BooleanSupplier;
import java.util.function.Consumer;

/**
 * A stand-in for Brevo's mail on this machine (`BREVO_ENDPOINT`): it knows every template of
 * `pulsar-kids-mail-templates/email-templates/templates.json` (one a letter, as `scripts/brevo-templates.mjs` names them), takes letters (`POST /v3/smtp/email`) and
 * cancels scheduled ones. Each letter is handed to the test in one plain shape — `to` (addresses), `subject`, `text`,
 * `html`, `headers`, `reply_to`, `scheduled_at`, `attachments`, `template: { id: <name>, variables }` — so tests read
 * what was sent, not how Brevo spells it. `refusing` — Brevo answers 400 with a message.
 */
public final class BrevoMailStub {
  private static final Path TEMPLATES = Path.of("../pulsar-kids-mail-templates/email-templates/templates.json");
  private final HttpServer server;
  private final Map<Long, String> names = new LinkedHashMap<>();

  private BrevoMailStub(HttpServer server) {
    this.server = server;
  }

  /** Starts it; `letters` gets each letter taken, `refusing` says whether it refuses now. */
  public static BrevoMailStub start(Consumer<JsonNode> letters, BooleanSupplier refusing) throws IOException {
    BrevoMailStub stub = new BrevoMailStub(HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0));
    long id = 1000;
    // One template a letter, its languages inside; an engagement day's played and new letters share one (scripts/brevo-templates.mjs).
    for (JsonNode one : Json.parse(Files.readString(TEMPLATES))) {
      String name = one.get("name").asText().replaceFirst("^(ENGAGEMENT-day-[a-z]+)-(played|new)$", "$1");
      if (!stub.names.containsValue(name)) stub.names.put(++id, name);
    }
    BrevoTemplates.forgetTemplates();
    stub.server.createContext("/v3/smtp", (exchange) -> stub.serve(exchange, letters, refusing));
    stub.server.start();
    return stub;
  }

  /** What `BREVO_ENDPOINT` is set to. */
  public String endpoint() {
    return "http://127.0.0.1:" + server.getAddress().getPort() + "/v3";
  }

  public void stop() {
    server.stop(0);
    BrevoTemplates.forgetTemplates();
  }

  private void serve(HttpExchange exchange, Consumer<JsonNode> letters, BooleanSupplier refusing) throws IOException {
    String method = exchange.getRequestMethod();
    String path = exchange.getRequestURI().getPath();
    if ("GET".equals(method) && path.equals("/v3/smtp/templates")) {
      List<Object> all = new ArrayList<>();
      names.forEach((id, name) -> all.add(Json.map("id", id, "name", name, "isActive", true)));
      reply(exchange, 200, Json.map("templates", all));
    } else if ("POST".equals(method) && path.equals("/v3/smtp/email")) {
      JsonNode sent = Json.parse(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
      if (refusing.getAsBoolean()) {
        reply(exchange, 400, Json.map("code", "invalid_parameter", "message", "no such mailbox"));
        return;
      }
      letters.accept(plain(sent));
      reply(exchange, 201, Json.map("messageId", "<" + UUID.randomUUID() + "@smtp-relay.mailin.fr>"));
    } else if ("DELETE".equals(method) && path.startsWith("/v3/smtp/email/")) {
      reply(exchange, 204, null);
    } else {
      reply(exchange, 404, Json.map("message", "not here"));
    }
  }

  /** Brevo's letter in the tests' shape. */
  private JsonNode plain(JsonNode sent) {
    ObjectNode out = Json.object();
    out.put("from", party(sent.get("sender")));
    var to = out.putArray("to");
    sent.path("to").forEach((one) -> to.add(one.path("email").asText()));
    if (sent.hasNonNull("subject")) out.put("subject", sent.get("subject").asText());
    if (sent.hasNonNull("textContent")) out.put("text", sent.get("textContent").asText());
    if (sent.hasNonNull("htmlContent")) out.put("html", sent.get("htmlContent").asText());
    if (sent.has("headers")) out.set("headers", sent.get("headers"));
    if (sent.has("replyTo")) out.put("reply_to", sent.get("replyTo").path("email").asText());
    if (sent.hasNonNull("scheduledAt")) out.put("scheduled_at", sent.get("scheduledAt").asText());
    if (sent.has("attachment")) {
      var files = out.putArray("attachments");
      sent.get("attachment").forEach((one) -> files.addObject().put("filename", one.path("name").asText()).put("content", one.path("content").asText()));
    }
    if (sent.has("templateId")) {
      ObjectNode template = out.putObject("template");
      template.put("id", names.getOrDefault(sent.get("templateId").asLong(), String.valueOf(sent.get("templateId").asLong())));
      template.set("variables", sent.has("params") ? sent.get("params") : Json.object());
    }
    return out;
  }

  private static String party(JsonNode one) {
    if (one == null) return null;
    String email = one.path("email").asText();
    String name = one.path("name").asText("");
    return name.isEmpty() ? email : name + " <" + email + ">";
  }

  private static void reply(HttpExchange exchange, int status, Object body) throws IOException {
    byte[] bytes = body == null ? new byte[0] : Json.write(body).getBytes(StandardCharsets.UTF_8);
    exchange.getResponseHeaders().set("Content-Type", "application/json");
    exchange.sendResponseHeaders(status, status == 204 ? -1 : bytes.length);
    if (status != 204) exchange.getResponseBody().write(bytes);
    exchange.close();
  }
}
