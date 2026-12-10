package com.pulsarkids.api.service.marketing.analytics;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.env.Vars;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.net.Http;
import com.pulsarkids.api.common.security.RateWindow;
import com.pulsarkids.api.core.marketing.Analytics;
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
 * Sends the game's events to Google Analytics 4 by its Measurement Protocol.
 * Off — and every event dropped — until `GA_MEASUREMENT_ID` and `GA_API_SECRET`
 * are set. A failure is logged and forgotten: counting never holds up a child.
 */
@Slf4j
@Service
public class AnalyticsService {
  private static final String COLLECT_URL = "https://www.google-analytics.com/mp/collect";
  private static final String MEASUREMENT_ID = "measurement_id";
  private static final String API_SECRET = "api_secret";
  private static final Duration TIMEOUT = Duration.ofSeconds(3);
  private static final HttpClient HTTP = Http.client(TIMEOUT);
  /** A game sends a batch at most every 1.5 s; this leaves room for a family behind one address. */
  private static final int REQUESTS_A_MINUTE = 120;
  private static final long MINUTE_MS = 60_000;

  private final RateWindow window = new RateWindow(REQUESTS_A_MINUTE, MINUTE_MS);


  public boolean ready() {
    return Env.optional(Vars.GA_MEASUREMENT_ID) != null && Env.optional(Vars.GA_API_SECRET) != null;
  }

  public boolean allowed(String address) {
    return window.allow(address, System.currentTimeMillis());
  }

  public void forward(Analytics.Batch batch, String country) {
    if (batch.empty() || !ready()) return;
    post(Analytics.payload(batch, country));
  }

  /** A paid invoice, from Stripe's webhook (`purchase`). */
  public void purchased(String invoiceId, String email, long amountMinor, String currency) {
    if (invoiceId == null || !ready()) return;
    Map<String, Object> body = Analytics.purchase(invoiceId, email, amountMinor, currency);
    Thread.ofVirtual().start(() -> post(body));
  }

  /** A trial of Family began (from Stripe's webhook, live only). */
  public void trialStarted(String email, String period) {
    if (!ready()) return;
    Map<String, Object> body = Analytics.trialStarted(email, period);
    Thread.ofVirtual().start(() -> post(body));
  }

  /** An activation letter went (`ActivationLetters`). */
  public void activationEmailSent(String email, String campaign) {
    if (!ready()) return;
    Map<String, Object> body = Analytics.activationEmailSent(email, campaign);
    Thread.ofVirtual().start(() -> post(body));
  }

  /** A paid Family ended (from Stripe's webhook, live only). */
  public void subscriptionCancelled(String email, String period, String reason) {
    if (!ready()) return;
    Map<String, Object> body = Analytics.subscriptionCancelled(email, period, reason);
    Thread.ofVirtual().start(() -> post(body));
  }

  private void post(Map<String, Object> body) {
    String endpoint = Env.optional(Vars.GA_ENDPOINT);
    String url = (endpoint == null ? COLLECT_URL : endpoint)
        + "?" + MEASUREMENT_ID + "=" + URLEncoder.encode(Env.optional(Vars.GA_MEASUREMENT_ID), StandardCharsets.UTF_8)
        + "&" + API_SECRET + "=" + URLEncoder.encode(Env.optional(Vars.GA_API_SECRET), StandardCharsets.UTF_8);
    try {
      HttpRequest request = HttpRequest.newBuilder(URI.create(url))
          .timeout(TIMEOUT)
          .header(Http.CONTENT_TYPE, Http.JSON)
          .POST(HttpRequest.BodyPublishers.ofString(Json.write(body), StandardCharsets.UTF_8))
          .build();
      HttpResponse<Void> res = HTTP.send(request, HttpResponse.BodyHandlers.discarding());
      if (res.statusCode() / 100 != 2) log.warn("Google Analytics refused events: {}", res.statusCode());
    } catch (InterruptedException err) {
      Thread.currentThread().interrupt();
    } catch (Exception err) {
      log.warn("Google Analytics unreachable: {}", err.getMessage());
    }
  }
}
