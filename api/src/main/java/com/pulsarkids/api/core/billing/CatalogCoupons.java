package com.pulsarkids.api.core.billing;

import static com.pulsarkids.api.core.billing.CatalogWords.RETENTION_COUPON;
import static com.pulsarkids.api.core.billing.CatalogWords.TIER;

import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.billing.Catalog.Coupon;
import com.pulsarkids.api.core.billing.Catalog.Price;
import com.pulsarkids.api.core.billing.Catalog.Product;
import com.pulsarkids.api.core.billing.Catalog.Region;
import com.pulsarkids.api.core.billing.Catalog.View;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.billing.OfferChoice;
import com.pulsarkids.api.model.plans.PlanTier;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The coupons of a plan: the one a new subscription starts with (everyday or the season's), the one offered to stay,
 * and how much a year saves.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class CatalogCoupons {
  private static final String INTRO_COUPON = "intro_coupon_";

  private static final String PROMO_COUPON = "promo_coupon_";

  private static final double HUNDRED = 100.0;

  private static final double MONTHS_A_YEAR = 12.0;

  /**
   * The coupon ids a catalogue's products name — for new subscriptions (`intro_coupon_<period>`) and for families
   * about to cancel (`retention_coupon_<period>`): `BillingService` reads them from Stripe.
   */
  public static List<String> introCouponIds(List<Product> products) {
    List<String> ids = new ArrayList<>();
    for (Product product : products) {
      if (product.metadata() == null) continue;
      for (String prefix : List.of(INTRO_COUPON, PROMO_COUPON, RETENTION_COUPON)) {
        for (BillingPeriod period : BillingPeriod.values()) {
          String id = product.metadata().get(prefix + period.wire());
          if (id != null && !id.isBlank() && !ids.contains(id.strip())) ids.add(id.strip());
        }
      }
    }
    return ids;
  }

  /** The valid coupon a new subscription of this plan and period starts with, or null. */
  private static Coupon introOf(Product plan, BillingPeriod period, Map<String, Coupon> coupons) {
    return couponOf(plan, INTRO_COUPON, period, coupons);
  }

  /** The season's valid coupon of this plan and period (`promo_coupon_<period>`), or null. */
  private static Coupon promoOf(Product plan, BillingPeriod period, Map<String, Coupon> coupons) {
    return couponOf(plan, PROMO_COUPON, period, coupons);
  }

  /** The coupon a new subscription starts with as the showcase offers the period: the season's when `promo` and valid, else the everyday one. */
  static Coupon startCoupon(Product plan, BillingPeriod period, OfferChoice choice, Map<String, Coupon> coupons) {
    if (choice == OfferChoice.OFF || choice == OfferChoice.PLAIN) return null;
    Coupon promo = choice == OfferChoice.PROMO ? promoOf(plan, period, coupons) : null;
    return promo != null ? promo : introOf(plan, period, coupons);
  }

  /**
   * The coupon a period's offer gives (the season's when `promo` and valid, else the everyday one; none for `plain`
   * and `off`) — for an account with a paid plan, taken when it switches to that period.
   */
  public static String offerCouponId(View view, String planId, BillingPeriod period, OfferChoice choice) {
    Product plan = view.products().stream().filter((p) -> p.id().equals(planId)).findFirst().orElse(null);
    if (plan == null) return null;
    Coupon coupon = startCoupon(plan, period, choice, view.coupons());
    return coupon == null ? null : coupon.id();
  }

  /**
   * The plans as the showcase offers them (`core/marketing/Showcase`): the paid plan without the periods switched off (its prices
   * and its extra child's), each period's start discount as offered — `intro.<period>: { percent, months, promo }`.
   * The free plan as it is: Basic is always offered.
   */
  public static List<Map<String, Object>> offered(View view, Function<BillingPeriod, OfferChoice> choice) {
    List<Map<String, Object>> out = new ArrayList<>();
    for (Map<String, Object> plan : view.plans()) {
      // The showcase's periods and season are Family's; the other plans stand as they are.
      if (!PlanTier.FAMILY.wire().equals(plan.get(Fields.TIER))) {
        out.add(plan);
        continue;
      }
      Product product = view.products().stream().filter((p) -> p.id().equals(plan.get(Fields.ID))).findFirst().orElse(null);
      Map<String, Object> copy = new LinkedHashMap<>(plan);
      Map<String, Object> intro = new LinkedHashMap<>();
      for (BillingPeriod period : BillingPeriod.values()) {
        OfferChoice chosen = choice.apply(period);
        if (product == null || chosen == OfferChoice.OFF) continue;
        Coupon coupon = startCoupon(product, period, chosen, view.coupons());
        if (coupon == null) continue;
        boolean promo = coupon == promoOf(product, period, view.coupons());
        // EU «Omnibus» (Directive 98/6/EC art. 6a; in Poland for services too): beside a season's price the lowest price
        // of the 30 days before it — the everyday start discount, which is always on offer.
        Coupon everyday = promo ? introOf(product, period, view.coupons()) : null;
        intro.put(period.wire(), Json.map(BillingFields.PERCENT, coupon.percentOff(), BillingFields.MONTHS, coupon.months(), BillingFields.PROMO, promo,
            BillingFields.PRIOR_PERCENT, promo ? (everyday == null ? 0 : everyday.percentOff()) : null));
      }
      copy.put(BillingFields.INTRO, intro);
      copy.put(BillingFields.PRICES, onlyOffered(plan.get(BillingFields.PRICES), choice));
      copy.put(BillingFields.EXTRA_CHILD, onlyOffered(plan.get(BillingFields.EXTRA_CHILD), choice));
      out.add(copy);
    }
    return out;
  }

  @SuppressWarnings("unchecked")
  private static List<Map<String, Object>> onlyOffered(Object prices, Function<BillingPeriod, OfferChoice> choice) {
    if (!(prices instanceof List<?> list)) return List.of();
    return ((List<Map<String, Object>>) list).stream().filter((price) -> {
      BillingPeriod period = Wire.of(BillingPeriod.class, (String) price.get(Fields.PERIOD));
      return period != null && choice.apply(period) != OfferChoice.OFF;
    }).toList();
  }

  /**
   * The largest discount the season offers, in whole per cent — what «up to N %» of the ticker says unless the owner
   * wrote their own: the month's coupon as it is (−50 %); the year as it saves against twelve months of the everyday
   * monthly price once its coupon is off, in the region where that is most (−46 %; Ukraine's is 45 %). Only periods
   * offered as `promo` count; 0 when none is.
   */
  public static int promoPercent(View view, Function<BillingPeriod, OfferChoice> choice) {
    Product plan = CatalogProducts.productOf(view, PlanTier.FAMILY);
    if (plan == null) return 0;
    int best = 0;
    Coupon month = choice.apply(BillingPeriod.MONTH) == OfferChoice.PROMO ? promoOf(plan, BillingPeriod.MONTH, view.coupons()) : null;
    if (month != null) best = (int) Math.round(month.percentOff());
    Coupon year = choice.apply(BillingPeriod.YEAR) == OfferChoice.PROMO ? promoOf(plan, BillingPeriod.YEAR, view.coupons()) : null;
    if (year != null) {
      for (Region region : view.regions()) {
        Price monthly = CatalogPrices.priceFor(view.prices(), plan.id(), region.id(), BillingPeriod.MONTH);
        Price yearly = CatalogPrices.priceFor(view.prices(), plan.id(), region.id(), BillingPeriod.YEAR);
        if (monthly == null || yearly == null || monthly.amount() <= 0) continue;
        best = Math.max(best, yearSaving(yearly.amount(), monthly.amount(), year.percentOff()));
      }
    }
    return best;
  }

  /**
   * What a year with `percentOff` taken off its price saves against twelve months, in whole per cent — as Stripe counts
   * the discount: rounded to a whole minor unit, then taken away (79 900 − 27 965 = 51 935 kopiyky).
   */
  public static int yearSaving(long yearAmount, long monthAmount, double percentOff) {
    long paid = yearAmount - Math.round(yearAmount * percentOff / HUNDRED);
    return (int) Math.round((1 - paid / (monthAmount * MONTHS_A_YEAR)) * HUNDRED);
  }

  /** The admin panel's view of each period's two coupons — everyday and the season's — as Stripe has them: `{ month: { standard, promo } }`. */
  public static Map<String, Object> offersView(View view) {
    Product plan = CatalogProducts.productOf(view, PlanTier.FAMILY);
    Map<String, Object> out = new LinkedHashMap<>();
    for (BillingPeriod period : BillingPeriod.values()) {
      Coupon standard = plan == null ? null : introOf(plan, period, view.coupons());
      Coupon promo = plan == null ? null : promoOf(plan, period, view.coupons());
      out.put(period.wire(), Json.map(BillingFields.STANDARD, couponJson(standard), BillingFields.PROMO, couponJson(promo)));
    }
    return out;
  }

  private static Map<String, Object> couponJson(Coupon coupon) {
    return coupon == null ? null : Json.map(Fields.ID, coupon.id(), BillingFields.PERCENT, coupon.percentOff(), BillingFields.MONTHS, coupon.months());
  }

  private static Coupon couponOf(Product plan, String prefix, BillingPeriod period, Map<String, Coupon> coupons) {
    String id = CatalogProducts.meta(plan, prefix + period.wire());
    Coupon coupon = id == null || coupons == null ? null : coupons.get(id.strip());
    return coupon != null && coupon.valid() && coupon.percentOff() > 0 ? coupon : null;
  }

  /** The valid coupon offered to a family about to cancel a subscription of this plan and period, or null. */
  public static Coupon retentionOf(View view, String planId, BillingPeriod period) {
    Product plan = view.products().stream().filter((p) -> p.id().equals(planId)).findFirst().orElse(null);
    return plan == null || period == null ? null : couponOf(plan, RETENTION_COUPON, period, view.coupons());
  }

  /** What the cards say of a plan's start discounts: `{ month: { percent, months } }`, empty without one. */
  static Map<String, Object> introView(Product plan, Map<String, Coupon> coupons) {
    return couponView(plan, INTRO_COUPON, coupons);
  }

  static Map<String, Object> couponView(Product plan, String prefix, Map<String, Coupon> coupons) {
    Map<String, Object> out = new LinkedHashMap<>();
    for (BillingPeriod period : BillingPeriod.values()) {
      Coupon coupon = couponOf(plan, prefix, period, coupons);
      if (coupon != null) out.put(period.wire(), Json.map(BillingFields.PERCENT, coupon.percentOff(), BillingFields.MONTHS, coupon.months()));
    }
    return out;
  }
}
