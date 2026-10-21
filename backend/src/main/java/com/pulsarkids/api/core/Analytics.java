package com.pulsarkids.api.core;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.model.AnalyticsEvent;
import com.pulsarkids.api.model.AnalyticsParam;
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
    String device = Json.text(Json.at(body, Fields.CLIENT));
    String session = Json.text(Json.at(body, Fields.SESSION));
    List<Event> events = new ArrayList<>();
    JsonNode list = Json.at(body, Fields.EVENTS);
    if (list.isArray()) {
      for (JsonNode item : list) {
        if (events.size() == MAX_EVENTS) break;
        AnalyticsEvent name = Wire.of(AnalyticsEvent.class, Json.at(item, Fields.NAME));
        if (name == null) continue;
        JsonNode atNode = Json.at(item, Fields.AT);
        long at = Json.isInt(atNode) ? Json.intOf(atNode) : now;
        if (at > now || now - at > MAX_AGE_MS) at = now;
        events.add(new Event(name, params(Json.at(item, Fields.PARAMS)), at));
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
}
