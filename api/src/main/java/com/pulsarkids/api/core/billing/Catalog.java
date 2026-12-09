package com.pulsarkids.api.core.billing;

import static com.pulsarkids.api.core.billing.CatalogWords.KIND;
import static com.pulsarkids.api.core.billing.CatalogWords.NAME;
import static com.pulsarkids.api.core.billing.CatalogWords.RETENTION_COUPON;
import static com.pulsarkids.api.core.billing.CatalogWords.TIER;

import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.billing.OfferChoice;
import com.pulsarkids.api.model.billing.PlanFact;
import com.pulsarkids.api.model.plans.PlanKind;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Function;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The plans of Pulsar Kids as Stripe keeps them, turned into what the site and
 * the game show. Stripe is the one place they are written — the owner edits a
 * plan, a price or a line of «what is included» in the Dashboard and the pages
 * follow. Nothing here calls Stripe: `BillingService` hands in the products and
 * prices it read.
 *
 * A product is ours when `metadata.app` is `pulsar-kids` and `metadata.kind` is a
 * `PlanKind`. Its metadata:
 *
 *   kind                 free | paid | extra_child | admin_only (Max: never shown)
 *   tier                 free | basic | family | max — which plan it is (`PlanTier`); a product with none is the free
 *                        plan or Family by its kind, as before there were four
 *   order                where it stands among the plans (1, 2, …)
 *   plan                 extra_child only: the id of the paid plan it adds to
 *   name_<lang>          its name in a language (else the product's name)
 *   tagline_<lang>       who it is for, one line
 *   badge_<lang>         a mark over the card («For the whole family»), optional
 *   feature_<n>_<lang>   what it includes, line n = 1, 2, … — several lines in one key with «|» between them (else the product's
 *                        marketing features, for a language with no lines of its own)
 *   daily_minutes, trial_days, children_included   its numbers (`PlanFact`)
 *   intro_coupon_<period>  a Stripe coupon a NEW subscription of that period (month | year) starts with, unless a
 *                        promotion code is given: `intro_coupon_month=FIRST_MONTH_30` — the first month −30 %. Shown on
 *                        the cards as `intro.<period>` ({ percent, months }); a coupon Stripe has not valid is left out
 *   promo_coupon_<period>  the season's coupon a new subscription of that period starts with while the showcase offers
 *                        the period as `promo` (`core/marketing/Showcase`, `/admin/showcase`): `promo_coupon_month=BF_MONTH_50`
 *                        (−50 % on the first month), `promo_coupon_year=BF_YEAR_35` (−35 % on the first year). Shown as
 *                        `intro.<period>` with `promo: true`; one Stripe has not valid falls back to the everyday coupon
 *   retention_coupon_<period>  a Stripe coupon offered to a family about to cancel a subscription of that period, once
 *                        per subscription — `RETENTION_30_ONCE` for both periods (the next payment −30 %, the owner,
 *                        2026-11-26). Shown as `retention.<period>`
 *
 * A price's metadata says whose it is:
 *
 *   region      its region's id (UA, PL, US, …) — one price per region and period
 *   countries   the countries (ISO alpha-2, comma-separated) that pay it
 *   fallback    true — the region of every country no region names
 *   langs       the site's languages whose page shows this region first (uk)
 *
 * This class holds the catalogue's shape (`View`, `Product`, `Price`, `Coupon`, `Region`), builds it and checks an
 * order; reading a product's metadata is `CatalogProducts`, its coupons `CatalogCoupons`, prices and regions
 * `CatalogPrices`.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Catalog {
  private static final String TAGLINE = "tagline_";

  private static final String BADGE = "badge_";

  private static final String LIST_SEPARATOR = ",";

  /** A Stripe product, as much of it as the catalogue reads. */
  public record Product(String id, String name, boolean active, Map<String, String> metadata, List<String> marketingFeatures) {}

  /** A Stripe price of a recurring plan. */
  public record Price(String id, String productId, String currency, String interval, long amount, boolean active, Map<String, String> metadata, String taxBehavior) {}

  /** A coupon a new subscription starts with (`intro_coupon_<period>`), as Stripe has it: valid, its per cent and months. */
  public record Coupon(String id, double percentOff, Integer months, boolean valid) {}

  /** A region whose prices a family pays. */
  public record Region(String id, String currency, List<String> countries, boolean fallback, List<String> langs) {}

  /** What the clients are sent: every region and every plan, in their order — and what it was made of, for an order. */
  public record View(List<Region> regions, List<Map<String, Object>> plans, List<Product> products, List<Price> prices, Map<String, Coupon> coupons) {}

  /** The most children one order may name; a family with more writes to the owner. */
  public static final int MAX_CHILDREN = 20;

  /** What a checkout charges: the plan's price, and as many extra-child slots as there are children beyond those included. */
  public record Order(String planId, String region, BillingPeriod period, int children, String planPriceId, String extraPriceId, int extraChildren, Integer trialDays, String introCouponId) {}

  /** Why an order cannot be made. */
  public enum Refusal { NO_PLAN, NO_PRICE, BAD_CHILDREN, PERIOD_OFF }

  /** An order, or why there is none. */
  public record OrderResult(Order order, Refusal refusal) {}

  /**
   * The order for a paid plan in a region and period for `children` children —
   * from the prices Stripe has, never from what the client says they cost.
   */
  public static OrderResult order(View view, String planId, String regionId, BillingPeriod period, int children) {
    return order(view, planId, regionId, period, children, OfferChoice.STANDARD);
  }

  /**
   * The order of a NEW subscription as the showcase offers the period now (`core/marketing/Showcase`): refused when the period is
   * switched off; with the season's coupon when it is `promo`. Changes of a running subscription keep the plain `order`.
   */
  public static OrderResult order(View view, String planId, String regionId, BillingPeriod period, int children, OfferChoice choice) {
    if (choice == OfferChoice.OFF) return new OrderResult(null, Refusal.PERIOD_OFF);
    Product plan = view.products().stream().filter((p) -> p.id().equals(planId) && p.active() && CatalogProducts.isOurs(p) && CatalogProducts.kindOf(p) == PlanKind.PAID).findFirst().orElse(null);
    if (plan == null || period == null || regionId == null) return new OrderResult(null, Refusal.NO_PLAN);
    String region = regionId.toUpperCase(Locale.ROOT);
    Price price = CatalogPrices.priceFor(view.prices(), plan.id(), region, period);
    if (price == null) return new OrderResult(null, Refusal.NO_PRICE);
    Map<String, Object> facts = CatalogProducts.facts(plan);
    int included = facts.get(PlanFact.CHILDREN_INCLUDED.wire()) instanceof Integer n ? n : 1;
    if (children < included || children > MAX_CHILDREN) return new OrderResult(null, Refusal.BAD_CHILDREN);
    int extra = children - included;
    String extraPriceId = null;
    if (extra > 0) {
      Product slot = view.products().stream().filter((p) -> p.active() && CatalogProducts.isOurs(p) && CatalogProducts.kindOf(p) == PlanKind.EXTRA_CHILD && CatalogProducts.addsTo(view.products(), p, plan)).findFirst().orElse(null);
      Price extraPrice = slot == null ? null : CatalogPrices.priceFor(view.prices(), slot.id(), region, period);
      if (extraPrice == null) return new OrderResult(null, Refusal.NO_PRICE);
      extraPriceId = extraPrice.id();
    }
    Integer trial = facts.get(PlanFact.TRIAL_DAYS.wire()) instanceof Integer days && days > 0 ? days : null;
    Coupon intro = CatalogCoupons.startCoupon(plan, period, choice, view.coupons());
    return new OrderResult(new Order(plan.id(), region, period, children, price.id(), extraPriceId, extra, trial, intro == null ? null : intro.id()), null);
  }

  public static View build(List<Product> products, List<Price> prices) {
    return build(products, prices, Map.of());
  }

  public static View build(List<Product> products, List<Price> prices, Map<String, Coupon> coupons) {
    Map<String, Region> regions = new TreeMap<>();
    List<Product> ours = products.stream().filter(Product::active).filter(CatalogProducts::isOurs).sorted(Comparator.comparingInt(CatalogProducts::rankOf)).toList();

    List<Map<String, Object>> plans = new ArrayList<>();
    for (Product product : ours) {
      PlanKind kind = CatalogProducts.kindOf(product);
      if (kind == PlanKind.EXTRA_CHILD || kind == PlanKind.ADMIN_ONLY) continue;
      // One product a plan: while a plan moves to a new product, the one that names its tier.
      if (!product.equals(CatalogProducts.productOf(ours, CatalogProducts.tierOf(product)))) continue;
      Map<String, Object> plan = Json.map(
          Fields.ID, product.id(),
          Fields.KIND, kind.wire(),
          Fields.TIER, CatalogProducts.tierOf(product) == null ? null : CatalogProducts.tierOf(product).wire(),
          Fields.NAME, perLang((lang) -> CatalogProducts.text(product, NAME, lang, product.name())),
          BillingFields.TAGLINE, perLang((lang) -> CatalogProducts.text(product, TAGLINE, lang, null)),
          BillingFields.BADGE, perLang((lang) -> CatalogProducts.text(product, BADGE, lang, null)),
          Fields.FEATURES, perLang((lang) -> CatalogProducts.features(product, lang)),
          Fields.FACTS, CatalogProducts.facts(product),
          BillingFields.INTRO, CatalogCoupons.introView(product, coupons),
          BillingFields.RETENTION, CatalogCoupons.couponView(product, RETENTION_COUPON, coupons),
          BillingFields.PRICES, CatalogPrices.pricesOf(product.id(), prices, regions),
          BillingFields.EXTRA_CHILD, ours.stream()
              .filter((extra) -> CatalogProducts.kindOf(extra) == PlanKind.EXTRA_CHILD && CatalogProducts.addsTo(ours, extra, product))
              .findFirst()
              .map((extra) -> CatalogPrices.pricesOf(extra.id(), prices, regions))
              .orElse(List.of()));
      plans.add(plan);
    }
    return new View(List.copyOf(regions.values()), plans, List.copyOf(products), List.copyOf(prices), Map.copyOf(coupons));
  }

  static <T> Map<String, T> perLang(java.util.function.Function<Lang, T> of) {
    Map<String, T> out = new LinkedHashMap<>();
    for (Lang lang : Lang.values()) out.put(lang.wire(), of.apply(lang));
    return out;
  }

  static List<String> list(String raw, boolean upper) {
    if (raw == null || raw.isBlank()) return List.of();
    return Arrays.stream(raw.split(LIST_SEPARATOR)).map(String::strip).filter((s) -> !s.isEmpty()).map((s) -> upper ? s.toUpperCase(Locale.ROOT) : s.toLowerCase(Locale.ROOT)).toList();
  }
}
