package com.pulsarkids.api.web.billing;
import com.pulsarkids.api.core.billing.CatalogPrices;
import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.service.billing.stripe.BillingStatusService;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.env.Portals;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.config.CorsFilter;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Headers;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.marketing.ShowcaseAudience;
import com.pulsarkids.api.service.account.AccountService;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.billing.consent.ConsentService;
import com.pulsarkids.api.core.billing.subscription.Begun;
import com.pulsarkids.api.service.billing.subscription.checkout.CheckoutService;
import com.pulsarkids.api.service.marketing.showcase.ShowcaseService;
import com.stripe.exception.StripeException;
import jakarta.servlet.http.HttpServletRequest;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Paying for Family — from the paywall of the parents' portal, a parent signed in:
 *
 *   POST /api/billing/checkout  { plan, period: "month"|"year", children, promo?, region?, lang? }
 *        → { sessionId, clientSecret, publishableKey, intro }   Stripe's Checkout (`elements` mode; `intro` — the
 *          plan's start discount is applied, no code field): the page
 *          mounts the address and card fields and draws the summary itself
 *        → { gift: true }   a promotion code of a coupon 100 % off (an offer of the owner's that asks for
 *          no card, or a code for ever): Family with no payment, with the offer's children
 *   GET  /api/billing/checkout?session=cs_…  → { status, email }   how it ended
 *   POST /api/billing/checkout/consent  { session, terms: "YYYY-MM-DD", consent: true, lang? } → { recorded: true }
 *        the parent ticked their consent in the payment form, right before the page confirms the payment
 *        (`ConsentService`); `terms` — the day of the terms shown. Without `consent: true` 400 `consent_required`.
 *
 * The region is the visitor's country's (by address, `GeoIp`); `region` from
 * the page counts only where the country is not known. The prices are Stripe's,
 * found by the order (`CatalogProducts.order`) — the page never names an amount. A code
 * Stripe does not have active is refused neutrally: 400 `offer_inactive`.
 * Off while the paid mode is off or Stripe has no key: 503 `billing_off`.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.BILLING_CHECKOUT)
public class CheckoutController extends ApiController {
  /** What a Checkout Session's id looks like. */
  private static final Pattern SESSION_ID = Pattern.compile("^cs_(test|live)_[A-Za-z0-9]{10,200}$");
  /** Where Stripe brings a parent back after a payment that had to leave the page (3-D Secure, a bank's app). */
  private static final String RETURN_PATH = "/parent?checkout={CHECKOUT_SESSION_ID}";
  /** The day of the terms the page showed (`LEGAL_UPDATED.terms`). */
  private static final Pattern TERMS_DAY = Pattern.compile("^\\d{4}-\\d{2}-\\d{2}$");

  private final AccountService accounts;
  private final BillingService billing;
  private final BillingStatusService billingStatus;
  private final CatalogService catalogs;
  private final SettingsService siteSettings;
  private final CheckoutService checkouts;
  private final ConsentService consents;
  private final ShowcaseService showcase;

  static Auth.User requireParent(HttpServletRequest request) {
    Auth.User user = Requests.requireUser(request);
    if (user.childId() != null) throw new HttpError(ApiError.PARENT_ONLY);
    return user;
  }

  private void requireOn() {
    if (!billing.configured() || !siteSettings.paidModeOn()) throw new HttpError(ApiError.BILLING_OFF);
  }

  /** The parents' portal of our own page the request came from (`…/parents`), else the configured one. */
  static String parentsOrigin(HttpServletRequest request) {
    String origin = request.getHeader(Headers.ORIGIN);
    if (origin != null && CorsFilter.isOurs(origin)) return Portals.parentsOf(origin);
    return Portals.parents();
  }

  @PostMapping
  public ResponseEntity<Object> start(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = requireParent(request);
    // A demo pays only once its address is proved: the cabinet sends the parents through Auth0 first.
    if (!accounts.isConfirmed((int) user.id())) throw new HttpError(ApiError.CONFIRM_REQUIRED);
    requireOn();
    BillingPeriod period = Wire.of(BillingPeriod.class, Json.at(body, Fields.PERIOD));
    String planId = Json.text(Json.at(body, Fields.PLAN));
    JsonNode rawChildren = Json.at(body, Fields.CHILDREN);
    if (planId == null || period == null) throw new HttpError(ApiError.INVALID_PLAN);
    if (!Json.isInt(rawChildren)) throw new HttpError(ApiError.INVALID_CHILDREN);
    try {
      Catalog.View view = catalogs.catalog();
      Catalog.Region region = CatalogPrices.regionFor(view.regions(), Requests.country(request));
      String regionId = region != null ? region.id() : Json.text(Json.at(body, BillingFields.REGION));
      if (regionId == null) regionId = view.regions().stream().filter(Catalog.Region::fallback).map(Catalog.Region::id).findFirst().orElse(null);
      String promo = Json.text(Json.at(body, BillingFields.PROMO));
      int children = (int) Json.intOf(rawChildren);
      // A new subscription is offered as the showcase offers its period now: switched off — refused; on promotion — the season's coupon.
      Catalog.OrderResult result = Catalog.order(view, planId, regionId, period, children, showcase.active().of(ShowcaseAudience.NEWCOMERS).of(period));
      if (result.refusal() == Catalog.Refusal.PERIOD_OFF) throw new HttpError(ApiError.PERIOD_UNAVAILABLE);
      if (result.refusal() == Catalog.Refusal.BAD_CHILDREN) throw new HttpError(ApiError.INVALID_CHILDREN);
      if (result.order() == null) throw new HttpError(ApiError.INVALID_PLAN);
      Lang lang = Wire.of(Lang.class, Json.at(body, Fields.LANG), messages.lang());
      Begun begun = checkouts.checkout((int) user.id(), user.email(), result.order(), promo, lang, parentsOrigin(request) + RETURN_PATH);
      if (begun.gift()) return fresh(Json.map(BillingFields.GIFT, true));
      return fresh(Json.map(Fields.SESSION_ID, begun.sessionId(), BillingFields.CLIENT_SECRET, begun.clientSecret(), BillingFields.PUBLISHABLE_KEY, billingStatus.publishableKey(), BillingFields.INTRO, begun.intro()));
    } catch (StripeException err) {
      log.error("[billing] checkout not begun: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  @GetMapping
  public ResponseEntity<Object> status(HttpServletRequest request, @RequestParam(name = Fields.SESSION, required = false) String sessionId) {
    requireParent(request);
    requireOn();
    if (sessionId == null || !SESSION_ID.matcher(sessionId).matches()) throw new HttpError(ApiError.INVALID_SESSION);
    try {
      return fresh(billingStatus.checkoutStatus(sessionId));
    } catch (StripeException err) {
      log.error("[billing] checkout not read: {}", err.getMessage());
      throw new HttpError(ApiError.INVALID_SESSION);
    }
  }

  @PostMapping(Routes.CONSENT)
  public ResponseEntity<Object> consent(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = requireParent(request);
    requireOn();
    String sessionId = Json.text(Json.at(body, Fields.SESSION));
    String terms = Json.text(Json.at(body, BillingFields.TERMS));
    if (sessionId == null || !SESSION_ID.matcher(sessionId).matches()) throw new HttpError(ApiError.INVALID_SESSION);
    JsonNode agreed = Json.at(body, BillingFields.CONSENT);
    if (!(agreed.isBoolean() && agreed.booleanValue()) || terms == null || !TERMS_DAY.matcher(terms).matches()) throw new HttpError(ApiError.CONSENT_REQUIRED);
    Lang lang = Wire.of(Lang.class, Json.at(body, Fields.LANG), messages.lang());
    try {
      ConsentService.Recorded recorded = consents.record((int) user.id(), sessionId, terms, lang);
      if (recorded == ConsentService.Recorded.STRIPE_OFF) throw new HttpError(ApiError.BILLING_OFF);
      if (recorded == ConsentService.Recorded.NOT_THEIRS) throw new HttpError(ApiError.INVALID_SESSION);
    } catch (StripeException err) {
      log.error("[billing] consent not recorded: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
    return fresh(Json.map(BillingFields.RECORDED, true));
  }

  static ResponseEntity<Object> fresh(Object body) {
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(body);
  }
}
