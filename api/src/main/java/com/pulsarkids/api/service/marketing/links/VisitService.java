package com.pulsarkids.api.service.marketing.links;

import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.marketing.Marketing;
import com.pulsarkids.api.common.security.Secrets;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.marketing.LinkMode;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * Counting arrivals — shared by the two front ends: the public site counts an
 * arrival by one of the owner's links (`website/`, `POST /api/site/visits`), the
 * game an arrival into the trial game (`POST /api/health`, with a ticket to
 * say later how it ended).
 */
@Service
@RequiredArgsConstructor
public class VisitService {
  /** What a visit's ticket and a visitor's hash are made from. */
  private static final String TICKET = "visit:";
  private static final String VISITOR = ":visitor:";

  private final LinkService marketingLinks;
  private final SettingsService siteSettings;

  /** Lets the browser that made a visit — and nobody else — say what became of it. */
  public static String token(long id) {
    return Secrets.ticket(TICKET + id);
  }

  /** A visitor is kept only as a hash of the address — enough to count different people. */
  public static String visitorOf(String clientIp) {
    return Secrets.sha256Hex(Env.jwtSecret() + VISITOR + clientIp).substring(0, 32);
  }

  /**
   * Records an arrival — unless it names a link that does not exist and is not
   * the trial game (a site arrival without a known link says nothing), or the
   * same visitor already arrived too often this hour. Answers
   * `{ ok, demoMinutes, visit?, token? }`.
   */
  public Map<String, Object> arrive(Marketing.Visit visit, String clientIp, String country, String userAgent) {
    int minutes = siteSettings.demoMinutes();
    boolean known = visit.link() != null && marketingLinks.linkExists(visit.link());
    Marketing.Visit kept = known ? visit : visit.withLink(null);
    if (kept.mode() == LinkMode.SITE && !known) return Json.map(Fields.OK, true, Fields.DEMO_MINUTES, minutes);

    String visitor = visitorOf(clientIp);
    if (marketingLinks.countRecentVisits(visitor) >= Marketing.MAX_VISITS_PER_HOUR) return Json.map(Fields.OK, true, Fields.DEMO_MINUTES, minutes);

    long id = marketingLinks.recordVisit(kept, country, Marketing.deviceOf(userAgent), visitor);
    return Json.map(Fields.OK, true, Fields.DEMO_MINUTES, minutes, Fields.VISIT, id, Fields.TOKEN, token(id));
  }
}
