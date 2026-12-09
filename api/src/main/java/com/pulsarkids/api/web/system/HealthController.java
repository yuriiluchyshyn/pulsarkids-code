package com.pulsarkids.api.web.system;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.model.marketing.ShowcaseAudience;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.ApiController;

import com.pulsarkids.api.model.HttpError;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.marketing.Marketing;
import com.pulsarkids.api.common.security.Secrets;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.marketing.LinkMode;
import com.pulsarkids.api.model.marketing.VisitEvent;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.billing.BillingService;
import com.pulsarkids.api.service.marketing.MarketingService;
import com.pulsarkids.api.service.schema.SchemaService;
import com.pulsarkids.api.service.marketing.VisitService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.info.BuildProperties;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The game's liveness probe, what is offered to the visitor, and the counting
 * of arrivals into the trial game. Open to any origin. The public site has its
 * own addresses (`website/`, `/api/site/*`) and does not ask here.
 *
 *   GET  /api/health  → { ok, version, country, availability, features: { paid, siteTheme, ticker: { enabled, discountPercent, autoDiscountPercent } } }
 *   POST /api/health  { link?, mode, via?, lang?, referrer?, game? }  an arrival into the trial game
 *                     → { ok, demoMinutes, visit?, token? }   (`mode: site` is the site's: not counted here)
 *   PUT  /api/health  { visit, token, event }                  how that trial game ended
 *
 * `country` (ISO 3166-1 alpha-2, or null when unknown) is where the request came
 * from, by its address (`common/geo/GeoIp`): the app offers the language of that country
 * to a visitor who has not chosen one. `availability` is what the owner offers
 * there (`Availability`) — never the rules themselves. `features.paid` says
 * whether the paid mode is on (the owner's switch in `/admin/settings`): off,
 * the site shows nothing of prices and the game nothing of paying.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.HEALTH)
public class HealthController extends ApiController {
  private final MarketingService marketing;
  private final BillingService billing;
  private final VisitService visits;
  private final SchemaService schema;
  private final ObjectProvider<BuildProperties> build;

  private static ResponseEntity<Object> fresh(Object... pairs) {
    return fresh(Json.map(pairs));
  }

  private static ResponseEntity<Object> fresh(Map<String, Object> body) {
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(body);
  }

  /** The paid mode, and the showcase the clients dress in (`BillingService.showcase`: `siteTheme`, `ticker`). */
  private Map<String, Object> features() {
    Map<String, Object> out = Json.map(Fields.PAID, marketing.paidModeOn());
    out.putAll(billing.showcase(ShowcaseAudience.SITE));
    return out;
  }
  /** The API's version (api/pom.xml, raised by scripts/version.mjs on a release); null when run without Maven's build-info. */
  private String version() {
    BuildProperties info = build.getIfAvailable();
    return info == null ? null : info.getVersion();
  }

  @GetMapping
  public ResponseEntity<Object> health(HttpServletRequest request) {
    String country = Requests.country(request);
    return fresh(Fields.OK, true, Fields.VERSION, version(), Fields.COUNTRY, country, Fields.AVAILABILITY, marketing.availabilityOf(country),
        Fields.FEATURES, features());
  }

  /**
   * An arrival into the trial game is always counted (a link it does not know
   * is dropped, the visit stays) — `VisitService`. `visit` + `token` let the
   * same browser report later how the trial game ended.
   */
  @PostMapping
  public ResponseEntity<Object> visitArrives(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Marketing.Visit visit = Marketing.cleanVisit(body);
    // An arrival on the site is counted by the site's own address (`POST /api/site/visits`).
    if (visit.mode() == LinkMode.SITE) {
      schema.ensure();
      return fresh(Fields.OK, true, Fields.DEMO_MINUTES, marketing.demoMinutes());
    }
    return fresh(visits.arrive(visit, Requests.clientIp(request), Requests.country(request), Requests.userAgent(request)));
  }

  /** What became of a trial game: `expired` or `cta`. */
  @PutMapping
  public ResponseEntity<Object> visitGoesOn(@RequestBody(required = false) JsonNode body) {
    JsonNode visit = Json.at(body, Fields.VISIT);
    if (!Json.isInt(visit) || !Secrets.safeEqual(Json.text(Json.at(body, Fields.TOKEN)), VisitService.token(Json.intOf(visit)))) throw new HttpError(ApiError.INVALID_TICKET);
    VisitEvent event = Wire.of(VisitEvent.class, Json.at(body, Fields.EVENT));
    if (event == null) throw new HttpError(ApiError.INVALID_EVENT);
    schema.ensure();
    marketing.markVisit(Json.intOf(visit), event);
    return fresh(Fields.OK, true);
  }
}
