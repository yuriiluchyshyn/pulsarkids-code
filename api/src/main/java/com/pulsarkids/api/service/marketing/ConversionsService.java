package com.pulsarkids.api.service.marketing;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.marketing.MetaConversions;
import com.pulsarkids.api.common.env.Vars;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * Tells Meta's Conversions API that a parent account was created, a trial of Family began or an invoice was paid
 * (`core/marketing/MetaConversions` decides what and when). Off until `META_PIXEL_ID` and `META_CAPI_TOKEN` are set. Sent in the background: a sign-in
 * never waits for Meta, and a failure is logged and forgotten.
 */
@Slf4j
@Service
public class ConversionsService {
  private static final String GRAPH = "https://graph.facebook.com/v21.0/";
  private static final String EVENTS = "/events";
  private static final String ACCESS_TOKEN = "access_token";
  private static final String CONTENT_TYPE = "Content-Type";
  private static final String JSON_TYPE = "application/json";
  private static final Duration TIMEOUT = Duration.ofSeconds(5);
  private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(TIMEOUT).build();

  private static String setting(String name) {
    String value = Env.get(name, "").strip();
    return value.isEmpty() ? null : value;
  }

  public boolean ready() {
    return setting(Vars.META_PIXEL_ID) != null && setting(Vars.META_CAPI_TOKEN) != null;
  }

  /** A new account: tell Meta, if the visitor brought the pixel's ids and the API is configured. */
  public void registered(int parentId, String email, MetaConversions.Ids ids, String ip, String userAgent, String country, String pageUrl) {
    if (ids == null || !ids.present() || email == null || !ready()) return;
    Map<String, Object> body = MetaConversions.registration(parentId, email, ids, ip, userAgent, country, pageUrl,
        System.currentTimeMillis() / 1000);
    Thread.ofVirtual().start(() -> send(body));
  }

  /** A paid invoice: tell Meta (`Purchase`), when the API is configured. */
  public void purchased(String invoiceId, String email, long amountMinor, String currency) {
    if (invoiceId == null || !ready()) return;
    Map<String, Object> body = MetaConversions.purchase(invoiceId, email, amountMinor, currency, System.currentTimeMillis() / 1000);
    Thread.ofVirtual().start(() -> send(body));
  }

  /** A trial of Family began: tell Meta (`StartTrial`), when the API is configured. */
  public void trialStarted(String subscriptionId, String email) {
    if (subscriptionId == null || !ready()) return;
    Map<String, Object> body = MetaConversions.startTrial(subscriptionId, email, System.currentTimeMillis() / 1000);
    Thread.ofVirtual().start(() -> send(body));
  }

  private void send(Map<String, Object> body) {
    String endpoint = setting(Vars.META_CAPI_ENDPOINT);
    String url = (endpoint == null ? GRAPH + setting(Vars.META_PIXEL_ID) + EVENTS : endpoint)
        + "?" + ACCESS_TOKEN + "=" + URLEncoder.encode(setting(Vars.META_CAPI_TOKEN), StandardCharsets.UTF_8);
    try {
      HttpRequest request = HttpRequest.newBuilder(URI.create(url))
          .timeout(TIMEOUT)
          .header(CONTENT_TYPE, JSON_TYPE)
          .POST(HttpRequest.BodyPublishers.ofString(Json.write(body), StandardCharsets.UTF_8))
          .build();
      HttpResponse<String> res = HTTP.send(request, HttpResponse.BodyHandlers.ofString());
      if (res.statusCode() / 100 != 2) log.warn("Meta Conversions API refused an event: {} {}", res.statusCode(), res.body());
    } catch (InterruptedException err) {
      Thread.currentThread().interrupt();
    } catch (Exception err) {
      log.warn("Meta Conversions API unreachable: {}", err.getMessage());
    }
  }
}
