package com.pulsarkids.api.core;

import com.fasterxml.jackson.databind.JsonNode;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The letters' templates as Resend keeps them (https://resend.com/docs/api-reference/templates): the admin's «Шаблони»
 * reads them from there, never from a copy of ours. Reading templates needs a key with full access — `RESEND_ADMIN_KEY`;
 * the sending key (`RESEND_API_KEY`) may only send. `RESEND_TEMPLATES_ENDPOINT` points it at a stand-in in tests.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class MailTemplates {
  private static final String URL = "https://api.resend.com/templates";
  private static final String BEARER = "Bearer ";
  private static final String AUTHORIZATION = "Authorization";
  private static final String DATA = "data";
  private static final String HAS_MORE = "has_more";
  private static final String ID = "id";
  /** Resend gives at most 100 a page. */
  private static final int PAGE = 100;
  /** Resend answers at most a few requests a second: a long list is still a handful of pages. */
  private static final int MAX_PAGES = 20;
  private static final Duration TIMEOUT = Duration.ofSeconds(30);
  private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

  /** Why the templates could not be read. */
  public static final class Unavailable extends RuntimeException {
    private final boolean configured;

    Unavailable(boolean configured, String why) {
      super(why);
      this.configured = configured;
    }

    /** False — there is no key to read them with. */
    public boolean configured() {
      return configured;
    }
  }

  public static boolean configured() {
    String key = Env.get(Vars.RESEND_ADMIN_KEY);
    return key != null && !key.isBlank();
  }

  private static String endpoint() {
    return Env.get(Vars.RESEND_TEMPLATES_ENDPOINT, URL).strip().replaceFirst("/+$", "");
  }

  /** Every template, as Resend lists them: `id`, `name`, `alias`, `status`, `created_at`, `updated_at`, `published_at`. */
  public static List<JsonNode> list() {
    List<JsonNode> out = new ArrayList<>();
    String after = null;
    for (int page = 0; page < MAX_PAGES; page++) {
      String query = "?limit=" + PAGE + (after == null ? "" : "&after=" + URLEncoder.encode(after, StandardCharsets.UTF_8));
      JsonNode body = get(endpoint() + query);
      JsonNode data = Json.at(body, DATA);
      data.forEach(out::add);
      if (!Json.at(body, HAS_MORE).asBoolean(false) || data.isEmpty()) break;
      after = Json.text(Json.at(data.get(data.size() - 1), ID));
    }
    return out;
  }

  /** One template with its `subject`, `html`, `text` and `variables`. */
  public static JsonNode one(String id) {
    return get(endpoint() + "/" + URLEncoder.encode(id, StandardCharsets.UTF_8));
  }

  private static JsonNode get(String address) {
    if (!configured()) throw new Unavailable(false, "templates_not_configured");
    try {
      HttpRequest request = HttpRequest.newBuilder(URI.create(address))
          .timeout(TIMEOUT).header(AUTHORIZATION, BEARER + Env.get(Vars.RESEND_ADMIN_KEY).strip()).GET().build();
      HttpResponse<String> res = HTTP.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
      if (res.statusCode() / 100 != 2) throw new Unavailable(true, "templates_unreadable (" + res.statusCode() + ")");
      return Json.MAPPER.readTree(res.body());
    } catch (InterruptedException err) {
      Thread.currentThread().interrupt();
      throw new Unavailable(true, "templates_unreachable: " + err.getMessage());
    } catch (java.io.IOException err) {
      throw new Unavailable(true, "templates_unreachable: " + err.getMessage());
    }
  }
}
