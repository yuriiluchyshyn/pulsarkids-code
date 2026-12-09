package com.pulsarkids.api.core.brevo;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.env.Vars;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.net.Http;
import com.pulsarkids.api.common.net.HttpMethod;
import com.pulsarkids.api.common.text.Urls;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Brevo's HTTP API (https://developers.brevo.com/reference): the families as contacts with attributes and lists, the
 * events that start Brevo's automations, letters made of Brevo's templates, and what became of each letter. On only
 * with `BREVO_SYNC=on` and `BREVO_API_KEY`; `BREVO_ENDPOINT` points it at a stand-in server in tests. A refusal is
 * thrown as `brevo_rejected (status): message`, an outage as `brevo_unreachable: …`. This class is the
 * transport and the switch; each part of the API has its class: `BrevoContacts`, `BrevoContactLists`,
 * `BrevoTemplates`, `BrevoMessages`, `BrevoReports`.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Brevo {
  private static final String URL = "https://api.brevo.com/v3";

  private static final String ON = "on";

  private static final String API_KEY = "api-key";

  private static final String MESSAGE = "message";

  private static final Duration TIMEOUT = Duration.ofSeconds(30);

  private static final HttpClient HTTP = Http.client(Duration.ofSeconds(10));


  /** Whether this instance keeps families in Brevo. */
  public static boolean on() {
    String key = Env.get(Vars.BREVO_API_KEY);
    return ON.equalsIgnoreCase(Env.get(Vars.BREVO_SYNC, "").strip()) && key != null && !key.isBlank();
  }

  /** Whether this instance can talk to Brevo at all (its key), keeping families there or not. */
  public static boolean configured() {
    String key = Env.get(Vars.BREVO_API_KEY);
    return key != null && !key.isBlank();
  }

  /**
   * Everything Brevo holds of an address, for the erasure of an account: the contact (with it its lists and its place
   * in every automation) and the log of the letters sent to it. A contact already gone is no error.
   */
  public static void forget(String email) {
    callOrNull(HttpMethod.DELETE, BrevoPath.CONTACTS.getPath() + "/" + Urls.encode(email) + "?identifierType=email_id");
    callOrNull(HttpMethod.DELETE, BrevoPath.LOG.getPath() + "/" + Urls.encode(email));
  }

  private static String endpoint() {
    String own = Env.get(Vars.BREVO_ENDPOINT);
    return own == null || own.isBlank() ? URL : own;
  }

  static JsonNode callOrNull(HttpMethod method, String path) {
    HttpResponse<String> res = exchange(method, path, null);
    if (res.statusCode() == Http.NOT_FOUND) return null;
    return answer(res);
  }

  static JsonNode call(HttpMethod method, String path, Object body) {
    return answer(exchange(method, path, body));
  }

  private static JsonNode answer(HttpResponse<String> res) {
    String text = res.body() == null ? "" : res.body();
    if (!Http.ok(res.statusCode())) {
      String detail = null;
      try {
        detail = Json.text(Json.at(Json.MAPPER.readTree(text), MESSAGE));
      } catch (Exception ignored) {
        // not JSON: no details
      }
      throw new IllegalStateException("brevo_rejected (" + res.statusCode() + "): " + (detail == null ? "no details" : detail));
    }
    if (text.isBlank()) return Json.object();
    try {
      return Json.MAPPER.readTree(text);
    } catch (Exception err) {
      return Json.object();
    }
  }

  private static HttpResponse<String> exchange(HttpMethod method, String path, Object body) {
    String key = Env.get(Vars.BREVO_API_KEY);
    if (key == null || key.isBlank()) throw new IllegalStateException("brevo_not_configured");
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create(endpoint() + path)).timeout(TIMEOUT)
        .header(API_KEY, key).header(Http.ACCEPT, Http.JSON).method(method.name(), Http.json(body));
    if (body != null) request.header(Http.CONTENT_TYPE, Http.JSON);
    return Http.send(HTTP, request.build(), "brevo");
  }
}
