package com.pulsarkids.api.core.marketing;

import com.pulsarkids.api.model.marketing.MarketingFields;
import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Secrets;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.model.marketing.AnalyticsEvent;
import com.pulsarkids.api.model.marketing.AnalyticsParam;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Wire;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The game's events on their way to Google Analytics 4 (`POST /api/events` →
 * the Measurement Protocol). Pure: what is read from the browser and what is
 * written for Google — the sending is `AnalyticsService`'s.
 *
 * Only names and details on the lists (`AnalyticsEvent`, `AnalyticsParam`)
 * pass; the device's own id is replaced by a keyed hash, the country is the
 * only thing about where the visitor is, and no IP address or browser goes to
 * Google — the request to it is the server's own.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Analytics {
  /** The most events one request may carry. */
  public static final int MAX_EVENTS = 20;
  /** The longest value of a detail (Google's own limit). */
  public static final int MAX_VALUE = 100;
  /** Google takes events up to three days old; older ones are sent as of now. */
  private static final long MAX_AGE_MS = 72L * 3600_000;

  private static final Pattern DEVICE = Pattern.compile("^[A-Za-z0-9-]{8,64}$");
  private static final Pattern SESSION = Pattern.compile("^\\d{1,12}$");
  private static final String CLIENT_KEY = ":analytics:";

  // The Measurement Protocol's own words.
  private static final String CLIENT_ID = "client_id";
  private static final String TIMESTAMP_MICROS = "timestamp_micros";
  private static final String NON_PERSONALIZED_ADS = "non_personalized_ads";
  private static final String USER_LOCATION = "user_location";
  private static final String COUNTRY_ID = "country_id";
  private static final String EVENTS = "events";
  private static final String NAME = "name";
  private static final String PARAMS = "params";
  private static final String SESSION_ID = "session_id";
  private static final String ENGAGEMENT_TIME_MSEC = "engagement_time_msec";
  /** GA4 counts a user as active only when an event says it was engaged: one millisecond is enough. */
  private static final int ENGAGED = 1;

  public record Event(AnalyticsEvent name, Map<String, Object> params, long at) {}

  /** What one request brought: the device, its session, the events. Null fields — nothing worth sending. */
  public record Batch(String device, String session, List<Event> events) {
    public boolean empty() {
      return device == null || events.isEmpty();
    }
  }

  /** The request's body as the browser sent it, kept to the lists and the limits. */
  public static Batch read(JsonNode body, long now) {
    String device = Json.text(Json.at(body, MarketingFields.CLIENT));
    String session = Json.text(Json.at(body, Fields.SESSION));
    List<Event> events = new ArrayList<>();
    JsonNode list = Json.at(body, MarketingFields.EVENTS);
    if (list.isArray()) {
      for (JsonNode item : list) {
        if (events.size() == MAX_EVENTS) break;
        AnalyticsEvent name = Wire.of(AnalyticsEvent.class, Json.at(item, Fields.NAME));
        if (name == null) continue;
        JsonNode atNode = Json.at(item, Fields.AT);
        long at = Json.isInt(atNode) ? Json.intOf(atNode) : now;
        if (at > now || now - at > MAX_AGE_MS) at = now;
        events.add(new Event(name, params(Json.at(item, MarketingFields.PARAMS)), at));
      }
    }
    return new Batch(device != null && DEVICE.matcher(device).matches() ? device : null,
        session != null && SESSION.matcher(session).matches() ? session : null, events);
  }

  /** Only the details on the list: short strings and numbers. */
  static Map<String, Object> params(JsonNode node) {
    Map<String, Object> params = new LinkedHashMap<>();
    if (!node.isObject()) return params;
    node.fields().forEachRemaining((field) -> {
      AnalyticsParam param = Wire.of(AnalyticsParam.class, field.getKey());
      JsonNode value = field.getValue();
      if (param == null) return;
      if (value.isNumber()) params.put(param.wire(), Json.tidy(value.doubleValue()));
      else if (value.isTextual() && !value.textValue().isEmpty()) {
        String text = value.textValue();
        params.put(param.wire(), text.length() > MAX_VALUE ? text.substring(0, MAX_VALUE) : text);
      }
    });
    return params;
  }

  /** The id Google knows the device by: a keyed hash of the device's own, which cannot be turned back into it. */
  public static String clientId(String device) {
    return Secrets.sha256Hex(Env.jwtSecret() + CLIENT_KEY + device).substring(0, 32);
  }

  /** The Measurement Protocol's body for a batch. `country` (ISO alpha-2) may be null. */
  public static Map<String, Object> payload(Batch batch, String country) {
    Map<String, Object> body = Json.map(CLIENT_ID, clientId(batch.device()), NON_PERSONALIZED_ADS, true);
    if (country != null) body.put(USER_LOCATION, Json.map(COUNTRY_ID, country));
    List<Map<String, Object>> events = new ArrayList<>();
    for (Event event : batch.events()) {
      Map<String, Object> params = new LinkedHashMap<>(event.params());
      if (batch.session() != null) params.put(SESSION_ID, batch.session());
      params.put(ENGAGEMENT_TIME_MSEC, ENGAGED);
      events.add(Json.map(NAME, event.name().wire(), PARAMS, params, TIMESTAMP_MICROS, event.at() * 1000));
    }
    body.put(EVENTS, events);
    return body;
  }

  private static final String PURCHASE = "purchase";
  private static final String TRANSACTION_ID = "transaction_id";
  private static final String VALUE = "value";
  private static final String CURRENCY = "currency";
  private static final String ITEMS = "items";
  private static final String ITEM_ID = "item_id";
  private static final String ITEM_NAME = "item_name";
  private static final String SUBSCRIPTION = "subscription";
  private static final String PRODUCT = "Pulsar Kids";
  private static final String SERVER_CLIENT = "srv.";
  private static final int CLIENT_HASH_LENGTH = 16;
  private static final double MINOR = 100.0;

  /**
   * A paid invoice for GA4's Measurement Protocol (`purchase`), sent by the server from Stripe's webhook so it is not
   * lost when the payer closes the tab. `transaction_id` — the invoice — keeps it from counting twice. The client id
   * is a hash of the payer's address: no one's own id or address leaves for Google.
   */
  public static Map<String, Object> purchase(String invoiceId, String email, long amountMinor, String currency) {
    Map<String, Object> params = Json.map(
        TRANSACTION_ID, invoiceId,
        VALUE, amountMinor / MINOR,
        CURRENCY, currency == null ? null : currency.toUpperCase(java.util.Locale.ROOT),
        ITEMS, List.of(Json.map(ITEM_ID, SUBSCRIPTION, ITEM_NAME, PRODUCT)));
    return serverEvent(PURCHASE, email == null ? invoiceId : email, params);
  }

  /** A trial of Family began (Stripe's `customer.subscription.created`, status `trialing`). */
  public static final String TRIAL_STARTED = "trial_started";
  /** A Family the family paid for has ended (Stripe's `customer.subscription.deleted`). */
  public static final String SUBSCRIPTION_CANCELLED = "subscription_cancelled";
  /** An activation letter went (`reason` — the letter's `utm_campaign`), so its clicks can be set against its sends. */
  public static final String ACTIVATION_EMAIL_SENT = "activation_email_sent";

  /** An activation letter, told when it is handed to Brevo: the same client id as the account's other server events. */
  public static Map<String, Object> activationEmailSent(String email, String campaign) {
    return serverEvent(ACTIVATION_EMAIL_SENT, email, Json.map(AnalyticsParam.REASON.wire(), campaign));
  }

  /** The plan the server's own events are about: only Family is paid for. */
  public static final String FAMILY = "family";

  /** A trial of Family, told from Stripe's webhook: the same client id as the payer's later `purchase`. */
  public static Map<String, Object> trialStarted(String email, String period) {
    return serverEvent(TRIAL_STARTED, email, Json.map(AnalyticsParam.PLAN.wire(), FAMILY, AnalyticsParam.PERIOD.wire(), period));
  }

  /** A paid Family that ended, and why, when the parent said (Stripe's `cancellation_details`). */
  public static Map<String, Object> subscriptionCancelled(String email, String period, String reason) {
    return serverEvent(SUBSCRIPTION_CANCELLED, email,
        Json.map(AnalyticsParam.PLAN.wire(), FAMILY, AnalyticsParam.PERIOD.wire(), period, AnalyticsParam.REASON.wire(), reason));
  }

  /** One event the server tells Google of itself; the client id is a hash of `who` (the payer's address), never the address. */
  private static Map<String, Object> serverEvent(String name, String who, Map<String, Object> params) {
    String client = SERVER_CLIENT + Secrets.sha256Hex(who == null ? name : who.strip().toLowerCase(java.util.Locale.ROOT)).substring(0, CLIENT_HASH_LENGTH);
    params.values().removeIf(java.util.Objects::isNull);
    return Json.map(CLIENT_ID, client, EVENTS, List.of(Json.map(NAME, name, PARAMS, params)));
  }
}
