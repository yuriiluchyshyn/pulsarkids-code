package com.pulsarkids.api.core.brevo;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.net.HttpMethod;
import com.pulsarkids.api.common.text.Urls;
import java.util.ArrayList;
import java.util.List;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** What Brevo tells back: what became of each letter (at most 90 days back) and its automations. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class BrevoReports {


  /** The longest Brevo's log of events reaches back. */
  public static final int HISTORY_DAYS = 90;

  private static final int HISTORY_PAGE = 2500;

  /** Every event of the letters sent to an address in the last `HISTORY_DAYS` days, newest first, as Brevo gives them. */
  public static List<JsonNode> history(String email) {
    List<JsonNode> all = new ArrayList<>();
    for (int offset = 0;; offset += HISTORY_PAGE) {
      JsonNode events = Brevo.call(HttpMethod.GET, BrevoPath.HISTORY.getPath() + "?limit=" + HISTORY_PAGE + "&offset=" + offset + "&days=" + HISTORY_DAYS + "&sort=desc&email=" + Urls.encode(email), null).path("events");
      events.forEach(all::add);
      if (events.size() < HISTORY_PAGE) return all;
    }
  }

  /** Brevo's automations: `id`, `name`, `status`… */
  public static List<JsonNode> workflows() {
    List<JsonNode> all = new ArrayList<>();
    Brevo.call(HttpMethod.GET, BrevoPath.WORKFLOWS.getPath() + "?limit=50", null).path("workflows").forEach(all::add);
    return all;
  }
}
