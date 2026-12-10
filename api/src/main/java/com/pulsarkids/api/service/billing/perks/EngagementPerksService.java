package com.pulsarkids.api.service.billing.perks;

import com.pulsarkids.api.core.billing.CatalogPrices;
import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.marketing.settings.AvailabilityService;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.core.plans.PlanGames;
import com.pulsarkids.api.core.plans.PlanRights;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.marketing.ShowcaseAudience;
import com.pulsarkids.api.model.plans.Access;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.subscription.CurrentPlanService;
import com.pulsarkids.api.service.billing.subscription.owner.OwnerBillingService;
import com.pulsarkids.api.service.billing.stripe.StripeCustomers;
import com.pulsarkids.api.service.marketing.showcase.ShowcaseService;
import com.pulsarkids.api.service.plans.PlansService;
import com.stripe.exception.StripeException;
import com.stripe.model.Coupon;
import com.stripe.model.PromotionCode;
import com.stripe.param.PromotionCodeCreateParams;
import com.stripe.param.PromotionCodeListParams;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * What the engagement letters ask of plans and Stripe. A personal code is a promotion code of the coupon `COUPON`, made
 * by the server itself on the side of Stripe the paid mode uses: one use, the family's own customer, an end. It has no
 * `app` in its metadata, so `stripe-promote.mjs` never carries a sandbox's code to production.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EngagementPerksService implements EngagementPerks {
  private static final String TRIALING = "trialing";
  /** The coupons of the personal codes: what they take off the first charge of a period (`scripts/stripe-setup.mjs`). */
  public static final Map<BillingPeriod, String> COUPONS = Map.of(BillingPeriod.MONTH, "ENGAGEMENT_MONTH_40", BillingPeriod.YEAR, "ENGAGEMENT_YEAR_30");
  /** The mark of a personal code and the period it is for. */
  public static final String META_PERSONAL = "engagement_period";
  private static final String EXCLUSIVE = "exclusive";
  private static final String PREFIX = "PK-";
  private static final int LETTERS = 6;
  /** Nothing that reads as something else: no 0/O, 1/I/L. */
  private static final String ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  private static final SecureRandom RANDOM = new SecureRandom();
  /** A code about to end is not worth sending again. */
  private static final long FEW = 10;

  private final CurrentPlanService currentPlans;
  private final OwnerBillingService ownerBilling;
  private final StripeCustomers customers;
  private final BillingService billing;
  private final CatalogService catalogs;
  private final ShowcaseService showcase;
  private final PlansService plans;
  private final AvailabilityService availability;
  private final SettingsService siteSettings;

  @Override
  public boolean free(int parentId) {
    return billing.configured() && siteSettings.paidModeOn() && currentPlans.onFree(parentId);
  }

  @Override
  public Map<Integer, PlanTier> tiers() {
    if (!billing.configured() || !siteSettings.paidModeOn()) return Map.of();
    Map<Integer, PlanTier> out = new HashMap<>();
    ownerBilling.adminViews().forEach((id, view) -> {
      Access access = Wire.of(Access.class, String.valueOf(view.get(BillingFields.ACCESS)));
      if (access != null) out.put(id, access.tier());
    });
    return out;
  }

  @Override
  public Map<Integer, Instant> renewals() {
    if (!billing.configured() || !siteSettings.paidModeOn()) return Map.of();
    Map<Integer, Instant> out = new HashMap<>();
    ownerBilling.adminViews().forEach((id, view) -> {
      Access access = Wire.of(Access.class, String.valueOf(view.get(BillingFields.ACCESS)));
      if (access == null || access.tier() == PlanTier.FREE || view.get(BillingFields.GIFT) != null || Boolean.TRUE.equals(view.get(BillingFields.CANCEL_AT_PERIOD_END))) return;
      Instant trial = instant(view.get(BillingFields.TRIAL_END));
      Instant next = TRIALING.equals(view.get(Fields.STATUS)) && trial != null ? trial : instant(view.get(BillingFields.PERIOD_END));
      if (next != null) out.put(id, next);
    });
    return out;
  }

  private static Instant instant(Object iso) {
    try {
      return iso == null ? null : Instant.parse(String.valueOf(iso));
    } catch (java.time.format.DateTimeParseException err) {
      return null;
    }
  }

  @Override
  public boolean report(PlanTier tier) {
    return plans.of(tier).progress();
  }

  @Override
  public boolean campaign() {
    return showcase.active().campaign() != null;
  }

  @Override
  public Code code(int parentId, Lang lang, BillingPeriod period, Instant until) {
    try {
      Code last = last(parentId).get(period);
      if (last != null && last.active()) return last;
      BillingMode mode = billing.mode();
      String customer = customers.customerFor(parentId, lang);
      if (customer == null) return null;
      PromotionCode made = billing.client(mode).v1().promotionCodes().create(PromotionCodeCreateParams.builder()
          .setPromotion(PromotionCodeCreateParams.Promotion.builder().setType(PromotionCodeCreateParams.Promotion.Type.COUPON).setCoupon(COUPONS.get(period)).build())
          .setCode(PREFIX + random())
          .setCustomer(customer)
          .setMaxRedemptions(1L)
          .setExpiresAt(until.getEpochSecond())
          .putMetadata(META_PERSONAL, period.wire())
          .build());
      return view(made);
    } catch (StripeException | HttpError err) {
      log.error("[engagement] no code for account {}: {}", parentId, err.getMessage());
      return null;
    }
  }

  @Override
  public Map<BillingPeriod, Code> lastCodes(int parentId) {
    try {
      return last(parentId);
    } catch (StripeException err) {
      log.error("[engagement] codes of account {} not read: {}", parentId, err.getMessage());
      return Map.of();
    }
  }

  /** Stripe lists the newest first. */
  private Map<BillingPeriod, Code> last(int parentId) throws StripeException {
    Map<BillingPeriod, Code> out = new EnumMap<>(BillingPeriod.class);
    BillingMode mode = billing.mode();
    String customer = billing.configured(mode) ? customers.customerOf(parentId, mode) : null;
    if (customer == null) return out;
    for (PromotionCode code : billing.client(mode).v1().promotionCodes().list(PromotionCodeListParams.builder().setCustomer(customer).setLimit(FEW).build()).getData()) {
      BillingPeriod period = code.getMetadata() == null ? null : Wire.of(BillingPeriod.class, code.getMetadata().get(META_PERSONAL));
      if (period != null) out.putIfAbsent(period, view(code));
    }
    return out;
  }

  private static Code view(PromotionCode code) {
    Instant until = code.getExpiresAt() == null ? null : Instant.ofEpochSecond(code.getExpiresAt());
    boolean spent = code.getMaxRedemptions() != null && code.getTimesRedeemed() != null && code.getTimesRedeemed() >= code.getMaxRedemptions();
    boolean over = until != null && !until.isAfter(Instant.now());
    return new Code(code.getCode(), until, Boolean.TRUE.equals(code.getActive()) && !spent && !over);
  }

  private static String random() {
    StringBuilder out = new StringBuilder();
    for (int i = 0; i < LETTERS; i++) out.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
    return out.toString();
  }

  @Override
  public Facts facts(Lang lang, String country) {
    try {
      PlanRights free = plans.of(PlanTier.FREE);
      PlanRights family = plans.of(PlanTier.FAMILY);
      Map<String, Object> availability = this.availability.availabilityOf(country);
      Catalog.Order month = order(catalogs.catalog(), country, BillingPeriod.MONTH);
      return new Facts(free.dailyMinutes() == null ? 0 : free.dailyMinutes(), open(free, availability, lang), open(family, availability, lang), family.childrenIncluded(),
          month == null || month.trialDays() == null ? 0 : month.trialDays());
    } catch (StripeException | RuntimeException err) {
      log.error("[engagement] plans not read: {}", err.getMessage());
      return null;
    }
  }

  @Override
  public Map<BillingPeriod, Price> prices(String country) {
    try {
      Catalog.View view = catalogs.catalog();
      Map<BillingPeriod, Price> out = new EnumMap<>(BillingPeriod.class);
      for (BillingPeriod period : BillingPeriod.values()) {
        Catalog.Order order = order(view, country, period);
        Catalog.Price price = order == null ? null : view.prices().stream().filter((one) -> one.id().equals(order.planPriceId())).findFirst().orElse(null);
        Coupon coupon = billing.client(billing.mode()).v1().coupons().retrieve(COUPONS.get(period));
        if (price == null || coupon.getPercentOff() == null || !Boolean.TRUE.equals(coupon.getValid())) return null;
        double percent = coupon.getPercentOff().doubleValue();
        Catalog.Coupon everyday = order.introCouponId() == null ? null : view.coupons().get(order.introCouponId());
        out.put(period, new Price(price.amount(), after(price.amount(), percent), everyday == null ? price.amount() : after(price.amount(), everyday.percentOff()),
            (int) Math.round(percent), price.currency(), !EXCLUSIVE.equals(price.taxBehavior())));
      }
      return out;
    } catch (StripeException | RuntimeException err) {
      log.error("[engagement] prices not read: {}", err.getMessage());
      return null;
    }
  }

  /** A new Family for the children it includes, where the family is, as the showcase offers it now; null — not on offer. */
  private Catalog.Order order(Catalog.View view, String country, BillingPeriod period) {
    String plan = CatalogProducts.planId(view, PlanTier.FAMILY);
    Catalog.Region region = CatalogPrices.regionFor(view.regions(), country);
    if (region == null) region = view.regions().stream().filter(Catalog.Region::fallback).findFirst().orElse(null);
    if (plan == null || region == null) return null;
    return Catalog.order(view, plan, region.id(), period, plans.of(PlanTier.FAMILY).childrenIncluded(), showcase.active().of(ShowcaseAudience.NEWCOMERS).of(period)).order();
  }

  /** What is paid once a coupon is off, as Stripe counts it: the discount rounded to a whole minor unit, then taken away. */
  private static long after(long amount, double percent) {
    return amount - Math.round(amount * percent / 100);
  }

  private static int open(PlanRights rights, Map<String, Object> availability, Lang lang) {
    return PlanGames.counts(rights, availability).get(lang.wire()) instanceof Map<?, ?> counts && counts.get(Fields.OPEN_COUNT) instanceof Integer n ? n : 0;
  }
}
