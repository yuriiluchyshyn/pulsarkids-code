package com.pulsarkids.api.web.marketing;
import com.pulsarkids.api.core.billing.CatalogCoupons;
import com.pulsarkids.api.model.marketing.MarketingFields;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.common.aop.AdminOnly;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.model.marketing.ShowcaseAudience;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.model.HttpError;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.core.billing.CatalogPrices;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.marketing.Showcase;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.marketing.showcase.ShowcaseService;
import com.stripe.exception.StripeException;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
/**
 * Admin: the showcase — the theme of the site and the paywall, the ticker, what each period of Family offers, and the
 * campaigns that switch them by time (`core/marketing/Showcase`, `docs/architecture/showcase-themes-and-offers.md`):
 *
 *   GET  /api/admin/showcase       → { base, campaigns, active: { campaignId, storefront }, now, offers, catalog, ...showcase }
 *   PUT  /api/admin/showcase       { base?, campaigns? }  → the same; each, when sent, replaces what is kept
 *   POST /api/admin/showcase/end   { id }                 → the same; that campaign ends now (one not begun goes)
 *
 * `offers` — each period's two coupons as Stripe has them ({ month: { standard, promo } }, null where Stripe has none);
 * `catalog` — the plans as Stripe has them with nothing switched off, for the panel's preview. Refusals:
 * `invalid_showcase`, `invalid_discount_percent` (1..99 or null), `basic_required`, `invalid_campaign`,
 * `campaign_overlap` (`conflict` — the other campaign's name), `campaign_not_found`. Requires `x-admin-key`.
 * A change of what holds orders the static site built anew within a minute (`site/service/ShowcaseBuilds`).
 */
@AdminOnly
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.ADMIN_SHOWCASE)
public class AdminShowcaseController extends ApiController {
  private final ShowcaseService showcase;
  private final BillingService billing;
  private final CatalogService catalogs;
  @GetMapping
  public ResponseEntity<Object> get(HttpServletRequest request) {
    return noStore(view(showcase.stored()));
  }
  @PutMapping
  public ResponseEntity<Object> put(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    return noStore(view(showcase.save(kept(() -> Showcase.edited(showcase.stored(), body)))));
  }
  @PostMapping(Routes.SHOWCASE_END)
  public ResponseEntity<Object> end(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    String id = Json.text(Json.at(body, Fields.ID));
    return noStore(view(showcase.save(kept(() -> Showcase.ended(showcase.stored(), id == null ? "" : id, showcase.now())))));
  }
  private static Showcase.Config kept(java.util.function.Supplier<Showcase.Config> edit) {
    try {
      return edit.get();
    } catch (Showcase.Invalid err) {
      throw err.getConflict() == null ? new HttpError(err.getError()) : new HttpError(err.getError(), Map.of(MarketingFields.CONFLICT, err.getConflict()));
    }
  }
  private Map<String, Object> view(Showcase.Config config) {
    Showcase.Active active = Showcase.activeAt(config, showcase.now());
    Map<String, Object> out = config.view();
    out.put(MarketingFields.ACTIVE, Json.map(MarketingFields.CAMPAIGN_ID, active.campaign() == null ? null : active.campaign().id(), MarketingFields.STOREFRONTS, active.storefronts().view()));
    out.put(MarketingFields.NOW, Json.iso(showcase.now()));
    if (billing.configured()) {
      try {
        Catalog.View catalog = catalogs.catalog();
        out.put(MarketingFields.OFFERS, CatalogCoupons.offersView(catalog));
        out.put(MarketingFields.CATALOG, Json.map(Fields.REGIONS, catalog.regions().stream().map(CatalogPrices::regionView).toList(), Fields.PLANS, catalog.plans()));
      } catch (StripeException err) {
        log.error("[showcase] catalogue not read: {}", err.getMessage());
      }
    }
    // What each audience sees now: the site's look at the top level (as before), every audience's under `seen`.
    out.putAll(catalogs.showcaseOf(active.of(ShowcaseAudience.SITE)));
    Map<String, Object> seen = new java.util.LinkedHashMap<>();
    for (ShowcaseAudience audience : ShowcaseAudience.values()) seen.put(audience.wire(), catalogs.showcaseOf(active.of(audience)));
    out.put(MarketingFields.SEEN, seen);
    return out;
  }
}
