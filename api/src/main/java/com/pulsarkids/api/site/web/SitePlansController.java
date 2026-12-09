package com.pulsarkids.api.site.web;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.pulsarkids.api.model.marketing.ShowcaseAudience;

import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.site.SiteRoutes;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.http.Requests;
import jakarta.servlet.http.HttpServletRequest;
import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The plans and their prices for the site's page of prices — in the browser
 * (`website/src/scripts/pricing/flow.ts`) and at its build (`website/build/pricing.ts`):
 *
 *   GET /api/site/plans  → { country, region, regions, plans }   (`CatalogService.plansFor`)
 *
 * 503 `billing_off` while the paid mode is off or Stripe is not set up, 502
 * `billing_unreachable` when Stripe cannot be read. The game asks `/api/billing/plans`.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(SiteRoutes.PLANS)
public class SitePlansController extends ApiController {
  private final BillingService billing;
  private final CatalogService catalogs;
  private final SettingsService siteSettings;

  @GetMapping
  public ResponseEntity<Object> plans(HttpServletRequest request) {
    if (!billing.configured() || !siteSettings.paidModeOn()) throw new HttpError(ApiError.BILLING_OFF);
    try {
      // The answer depends on the visitor's country: a browser may keep it a little, a shared cache not.
      return ResponseEntity.ok().cacheControl(CacheControl.maxAge(5, TimeUnit.MINUTES).cachePrivate()).body(catalogs.plansFor(Requests.country(request), ShowcaseAudience.SITE));
    } catch (com.stripe.exception.StripeException err) {
      log.error("[site] plans not read: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }
}
