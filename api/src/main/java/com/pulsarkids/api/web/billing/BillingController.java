package com.pulsarkids.api.web.billing;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.marketing.ShowcaseAudience;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.billing.subscription.CurrentPlanService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The plans and their prices, as Stripe keeps them (`Catalog`) — public, any
 * origin may ask (the site's page of prices, its build, the game):
 *
 *   GET /api/billing/plans  → { country, region, regions: [{ id, currency, countries, fallback, langs }],
 *                               plans: [{ id, kind, name, tagline, badge, features, facts, prices, extraChild }] }
 *
 * `region` is the visitor's (by address, `GeoIp`). 503 `billing_off`
 * while the paid mode is off (`/admin/settings`) or without a Stripe key —
 * nothing of paying is offered then —, 502 `billing_unreachable` when Stripe
 * cannot be read.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.BILLING_PLANS)
public class BillingController extends ApiController {
  private final BillingService billing;
  private final CatalogService catalogs;
  private final SettingsService siteSettings;
  private final CurrentPlanService currentPlans;

  @GetMapping
  public ResponseEntity<Object> plans(HttpServletRequest request) {
    if (!billing.configured() || !siteSettings.paidModeOn()) throw new HttpError(ApiError.BILLING_OFF);
    try {
      // A parent's session: the plans as the showcase offers them to this account (no plan or Basic, or a paid plan) —
      // never kept by the browser, the account's plan may change. Without one: the site's showcase, kept a little.
      Auth.User user = Requests.user(request);
      if (user != null && user.childId() == null) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(catalogs.plansFor(Requests.country(request), currentPlans.audienceOf((int) user.id())));
      }
      // The answer depends on the visitor's country: a browser may keep it a little, a shared cache not.
      return ResponseEntity.ok().cacheControl(CacheControl.maxAge(5, TimeUnit.MINUTES).cachePrivate()).body(catalogs.plansFor(Requests.country(request), ShowcaseAudience.SITE));
    } catch (com.stripe.exception.StripeException err) {
      log.error("[billing] plans not read: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }
}
