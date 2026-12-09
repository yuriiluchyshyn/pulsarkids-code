package com.pulsarkids.api.core.marketing;

import com.pulsarkids.api.model.marketing.MarketingFields;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Secrets;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.model.Fields;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * What the API tells Meta's Conversions API when a parent account is created (`CompleteRegistration`).
 * Pure: the rules and the payload, no network (`service/marketing/analytics/ConversionsService` sends it).
 *
 * The event is sent ONLY when the browser brings the Meta pixel's own cookies from the public site
 * (`_fbp`, `_fbc`). The site sets them only where the pixel may count (`website/src/consent.ts`: a «yes»
 * where the GDPR applies, no «no» and no Global Privacy Control elsewhere) and deletes them on a «no» —
 * so their presence is the visitor's permission, and their absence means nothing is sent. The game
 * itself runs no pixel; the parents' sign-in only passes the two values on.
 *
 * The address is sent as Meta asks: lower-cased and SHA-256 hashed, never in the clear; the account id
 * is hashed too (`external_id`) and is the event id, so a repeat is counted once.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class MetaConversions {
  public static final String COMPLETE_REGISTRATION = "CompleteRegistration";
  public static final String PURCHASE = "Purchase";
  public static final String START_TRIAL = "StartTrial";
  private static final String TRIAL_PREFIX = "trial-";
  private static final String PURCHASE_PREFIX = "pay-";
  private static final String CUSTOM_DATA = "custom_data";
  private static final String VALUE = "value";
  private static final String CURRENCY = "currency";
  /** Minor units (cents, kopecks, groszy) in a whole unit of the currencies we sell in. */
  private static final double MINOR = 100.0;
  private static final String WEBSITE = "website";
  private static final String EVENT_PREFIX = "reg-";

  /** `fb.<subdomain index>.<creation time>.<random or fbclid>` — what Meta's pixel writes. */
  private static final Pattern COOKIE = Pattern.compile("^fb\\.\\d\\.\\d{10,13}\\.[A-Za-z0-9_.-]{1,500}$");

  private static final Pattern IP = Pattern.compile("^[0-9a-fA-F:.]{3,45}$");
  /** The parents' sign-in page, where an account is created. */
  public static final String SIGNUP_PAGE = "/parent-login";

  private static final String DATA = "data";
  private static final String EVENT_NAME = "event_name";
  private static final String EVENT_TIME = "event_time";
  private static final String EVENT_ID = "event_id";
  private static final String ACTION_SOURCE = "action_source";
  private static final String EVENT_SOURCE_URL = "event_source_url";
  private static final String USER_DATA = "user_data";
  private static final String EM = "em";
  private static final String EXTERNAL_ID = "external_id";
  private static final String CLIENT_IP = "client_ip_address";
  private static final String CLIENT_UA = "client_user_agent";
  private static final String COUNTRY = "country";

  /** The pixel's ids a browser sent, each checked to look like the pixel's own. */
  public record Ids(String fbp, String fbc) {
    public boolean present() {
      return fbp != null || fbc != null;
    }
  }

  private static String cookie(JsonNode value) {
    String text = Json.text(value);
    if (text == null) return null;
    text = text.strip();
    return COOKIE.matcher(text).matches() ? text : null;
  }

  /** The ids in a sign-in's `meta` field, or null when there are none (then nothing is sent). */
  public static Ids clean(JsonNode raw) {
    if (raw == null || !raw.isObject()) return null;
    Ids ids = new Ids(cookie(raw.get(MarketingFields.FBP)), cookie(raw.get(MarketingFields.FBC)));
    return ids.present() ? ids : null;
  }

  /** Meta's normalised hash of an address. */
  public static String hashedEmail(String email) {
    return Secrets.sha256Hex(email.strip().toLowerCase());
  }

  /** The body for `POST /<pixel>/events`. `ip`, `userAgent`, `country` may be null. */
  public static Map<String, Object> registration(int parentId, String email, Ids ids, String ip, String userAgent,
      String country, String pageUrl, long epochSeconds) {
    Map<String, Object> user = new LinkedHashMap<>();
    user.put(EM, List.of(hashedEmail(email)));
    user.put(EXTERNAL_ID, List.of(Secrets.sha256Hex(String.valueOf(parentId))));
    if (ip != null && IP.matcher(ip).matches()) user.put(CLIENT_IP, ip);
    if (userAgent != null && !userAgent.isBlank()) user.put(CLIENT_UA, userAgent);
    if (ids.fbp() != null) user.put(MarketingFields.FBP, ids.fbp());
    if (ids.fbc() != null) user.put(MarketingFields.FBC, ids.fbc());
    if (country != null && country.length() == 2) user.put(COUNTRY, List.of(Secrets.sha256Hex(country.toLowerCase())));

    Map<String, Object> event = new LinkedHashMap<>();
    event.put(EVENT_NAME, COMPLETE_REGISTRATION);
    event.put(EVENT_TIME, epochSeconds);
    event.put(EVENT_ID, EVENT_PREFIX + parentId);
    event.put(ACTION_SOURCE, WEBSITE);
    if (pageUrl != null) event.put(EVENT_SOURCE_URL, pageUrl);
    event.put(USER_DATA, user);
    return Json.map(DATA, List.of(event));
  }

  /**
   * The body for a paid invoice (`Purchase`): its amount and currency, the payer's hashed address. `event_id` is the
   * invoice's id, so a webhook delivered twice — or the pixel telling the same — counts once.
   */
  public static Map<String, Object> purchase(String invoiceId, String email, long amountMinor, String currency, long epochSeconds) {
    Map<String, Object> user = new LinkedHashMap<>();
    if (email != null && !email.isBlank()) user.put(EM, List.of(hashedEmail(email)));
    Map<String, Object> event = new LinkedHashMap<>();
    event.put(EVENT_NAME, PURCHASE);
    event.put(EVENT_TIME, epochSeconds);
    event.put(EVENT_ID, PURCHASE_PREFIX + invoiceId);
    event.put(ACTION_SOURCE, WEBSITE);
    event.put(USER_DATA, user);
    event.put(CUSTOM_DATA, Json.map(VALUE, amountMinor / MINOR, CURRENCY, currency == null ? null : currency.toUpperCase(java.util.Locale.ROOT)));
    return Json.map(DATA, List.of(event));
  }

  /** A trial of Family (`StartTrial`); `event_id` `trial-<subscription>`, so a webhook sent twice counts once. */
  public static Map<String, Object> startTrial(String subscriptionId, String email, long epochSeconds) {
    Map<String, Object> user = new LinkedHashMap<>();
    if (email != null && !email.isBlank()) user.put(EM, List.of(hashedEmail(email)));
    Map<String, Object> event = new LinkedHashMap<>();
    event.put(EVENT_NAME, START_TRIAL);
    event.put(EVENT_TIME, epochSeconds);
    event.put(EVENT_ID, TRIAL_PREFIX + subscriptionId);
    event.put(ACTION_SOURCE, WEBSITE);
    event.put(USER_DATA, user);
    return Json.map(DATA, List.of(event));
  }
}
