package com.pulsarkids.api.core.billing;

import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.billing.OfferChoice;
import com.pulsarkids.api.model.billing.PlanFact;
import com.pulsarkids.api.model.plans.PlanKind;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.model.Wire;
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
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Catalog {
  private static final String APP = "app";
  private static final String APP_VALUE = "pulsar-kids";
  private static final String KIND = "kind";
  private static final String TIER = "tier";
  private static final String ORDER = "order";
  private static final String PLAN = "plan";
  private static final String NAME = "name_";
  private static final String TAGLINE = "tagline_";
  private static final String BADGE = "badge_";
  private static final String FEATURE = "feature_";
  /** Between the lines of one `feature_<n>_<lang>`. */
  private static final String LINES = "\\|";
  private static final String INTRO_COUPON = "intro_coupon_";
  private static final String RETENTION_COUPON = "retention_coupon_";
  private static final String PROMO_COUPON = "promo_coupon_";
  private static final double HUNDRED = 100.0;
  private static final double MONTHS_A_YEAR = 12.0;
  private static final String REGION = "region";
  private static final String COUNTRIES = "countries";
  private static final String FALLBACK = "fallback";
  private static final String LANGS = "langs";
  private static final String TRUE = "true";
  /** Stripe's word for a price the tax is added on top of. */
  private static final String EXCLUSIVE = "exclusive";
  private static final String LIST_SEPARATOR = ",";
  private static final String LANG_SEPARATOR = "_";
  private static final int MAX_FEATURES = 20;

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
    Product plan = view.products().stream().filter((p) -> p.id().equals(planId) && p.active() && isOurs(p) && kindOf(p) == PlanKind.PAID).findFirst().orElse(null);
    if (plan == null || period == null || regionId == null) return new OrderResult(null, Refusal.NO_PLAN);
    String region = regionId.toUpperCase(Locale.ROOT);
    Price price = priceFor(view.prices(), plan.id(), region, period);
    if (price == null) return new OrderResult(null, Refusal.NO_PRICE);
    Map<String, Object> facts = facts(plan);
    int included = facts.get(PlanFact.CHILDREN_INCLUDED.wire()) instanceof Integer n ? n : 1;
    if (children < included || children > MAX_CHILDREN) return new OrderResult(null, Refusal.BAD_CHILDREN);
    int extra = children - included;
    String extraPriceId = null;
    if (extra > 0) {
      Product slot = view.products().stream().filter((p) -> p.active() && isOurs(p) && kindOf(p) == PlanKind.EXTRA_CHILD && addsTo(view.products(), p, plan)).findFirst().orElse(null);
      Price extraPrice = slot == null ? null : priceFor(view.prices(), slot.id(), region, period);
      if (extraPrice == null) return new OrderResult(null, Refusal.NO_PRICE);
      extraPriceId = extraPrice.id();
    }
    Integer trial = facts.get(PlanFact.TRIAL_DAYS.wire()) instanceof Integer days && days > 0 ? days : null;
    Coupon intro = startCoupon(plan, period, choice, view.coupons());
    return new OrderResult(new Order(plan.id(), region, period, children, price.id(), extraPriceId, extra, trial, intro == null ? null : intro.id()), null);
  }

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
  private static Coupon startCoupon(Product plan, BillingPeriod period, OfferChoice choice, Map<String, Coupon> coupons) {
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
        intro.put(period.wire(), Json.map(Fields.PERCENT, coupon.percentOff(), Fields.MONTHS, coupon.months(), Fields.PROMO, promo,
            Fields.PRIOR_PERCENT, promo ? (everyday == null ? 0 : everyday.percentOff()) : null));
      }
      copy.put(Fields.INTRO, intro);
      copy.put(Fields.PRICES, onlyOffered(plan.get(Fields.PRICES), choice));
      copy.put(Fields.EXTRA_CHILD, onlyOffered(plan.get(Fields.EXTRA_CHILD), choice));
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
    Product plan = productOf(view, PlanTier.FAMILY);
    if (plan == null) return 0;
    int best = 0;
    Coupon month = choice.apply(BillingPeriod.MONTH) == OfferChoice.PROMO ? promoOf(plan, BillingPeriod.MONTH, view.coupons()) : null;
    if (month != null) best = (int) Math.round(month.percentOff());
    Coupon year = choice.apply(BillingPeriod.YEAR) == OfferChoice.PROMO ? promoOf(plan, BillingPeriod.YEAR, view.coupons()) : null;
    if (year != null) {
      for (Region region : view.regions()) {
        Price monthly = priceFor(view.prices(), plan.id(), region.id(), BillingPeriod.MONTH);
        Price yearly = priceFor(view.prices(), plan.id(), region.id(), BillingPeriod.YEAR);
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
    Product plan = productOf(view, PlanTier.FAMILY);
    Map<String, Object> out = new LinkedHashMap<>();
    for (BillingPeriod period : BillingPeriod.values()) {
      Coupon standard = plan == null ? null : introOf(plan, period, view.coupons());
      Coupon promo = plan == null ? null : promoOf(plan, period, view.coupons());
      out.put(period.wire(), Json.map(Fields.STANDARD, couponJson(standard), Fields.PROMO, couponJson(promo)));
    }
    return out;
  }
  private static Map<String, Object> couponJson(Coupon coupon) {
    return coupon == null ? null : Json.map(Fields.ID, coupon.id(), Fields.PERCENT, coupon.percentOff(), Fields.MONTHS, coupon.months());
  }

  private static Coupon couponOf(Product plan, String prefix, BillingPeriod period, Map<String, Coupon> coupons) {
    String id = meta(plan, prefix + period.wire());
    Coupon coupon = id == null || coupons == null ? null : coupons.get(id.strip());
    return coupon != null && coupon.valid() && coupon.percentOff() > 0 ? coupon : null;
  }

  /** The valid coupon offered to a family about to cancel a subscription of this plan and period, or null. */
  public static Coupon retentionOf(View view, String planId, BillingPeriod period) {
    Product plan = view.products().stream().filter((p) -> p.id().equals(planId)).findFirst().orElse(null);
    return plan == null || period == null ? null : couponOf(plan, RETENTION_COUPON, period, view.coupons());
  }

  /** What the cards say of a plan's start discounts: `{ month: { percent, months } }`, empty without one. */
  private static Map<String, Object> introView(Product plan, Map<String, Coupon> coupons) {
    return couponView(plan, INTRO_COUPON, coupons);
  }

  private static Map<String, Object> couponView(Product plan, String prefix, Map<String, Coupon> coupons) {
    Map<String, Object> out = new LinkedHashMap<>();
    for (BillingPeriod period : BillingPeriod.values()) {
      Coupon coupon = couponOf(plan, prefix, period, coupons);
      if (coupon != null) out.put(period.wire(), Json.map(Fields.PERCENT, coupon.percentOff(), Fields.MONTHS, coupon.months()));
    }
    return out;
  }

  /** A price of the catalogue by its Stripe id, or null. */
  public static Price priceById(View view, String priceId) {
    return view.prices().stream().filter((price) -> price.id().equals(priceId)).findFirst().orElse(null);
  }

  /** What a product of the catalogue is, or null for one that is not ours. */
  public static PlanKind kindOf(View view, String productId) {
    return view.products().stream().filter((p) -> p.id().equals(productId) && isOurs(p)).findFirst().map(Catalog::kindOf).orElse(null);
  }

  /** How many children a paid plan includes before a slot is added (1 when it does not say). */
  public static int childrenIncluded(View view, String planId) {
    Product plan = view.products().stream().filter((p) -> p.id().equals(planId)).findFirst().orElse(null);
    return plan != null && facts(plan).get(PlanFact.CHILDREN_INCLUDED.wire()) instanceof Integer n ? n : 1;
  }

  /** The minutes a day the free plan allows (its `daily_minutes`), or `fallback` when the catalogue does not say. */
  public static int dailyMinutes(View view, int fallback) {
    return view.products().stream()
        .filter((p) -> p.active() && isOurs(p) && tierOf(p) == PlanTier.FREE)
        .findFirst()
        .map((p) -> facts(p).get(PlanFact.DAILY_MINUTES.wire()) instanceof Integer n && n > 0 ? n : fallback)
        .orElse(fallback);
  }
  /**
   * The free plan's price of nothing in a region — Basic is a subscription of it in Stripe, so the plan an account chose
   * is Stripe's too. Null when the catalogue has none for the region (then the fallback region's is asked).
   */
  public static Price freePrice(View view, String region) {
    return zeroPrice(view, PlanTier.FREE, region);
  }

  /** The price of nothing of the free plan or Max in a region, else in the fallback region; null — none. */
  public static Price zeroPrice(View view, PlanTier tier, String region) {
    Product free = productOf(view, tier);
    if (free == null || region == null) return null;
    Price own = priceFor(view.prices(), free.id(), region.toUpperCase(Locale.ROOT), BillingPeriod.MONTH);
    if (own != null) return own;
    String fallback = view.regions().stream().filter(Region::fallback).map(Region::id).findFirst().orElse(null);
    return fallback == null ? null : priceFor(view.prices(), free.id(), fallback, BillingPeriod.MONTH);
  }

  /** The id of the paid plan of the catalogue (Family), or null. */
  public static String paidPlanId(View view) {
    Product family = productOf(view, PlanTier.FAMILY);
    return family == null ? null : family.id();
  }

  /** The region a price is of (its metadata), or null. */
  public static String regionOf(Price price) {
    String region = price.metadata() == null ? null : price.metadata().get(REGION);
    return region == null ? null : region.strip().toUpperCase(Locale.ROOT);
  }

  private static Price priceFor(List<Price> prices, String productId, String region, BillingPeriod period) {
    for (Price price : prices) {
      if (!price.active() || !productId.equals(price.productId()) || price.metadata() == null) continue;
      String own = price.metadata().get(REGION);
      if (own != null && own.strip().equalsIgnoreCase(region) && period == Wire.of(BillingPeriod.class, price.interval())) return price;
    }
    return null;
  }

  public static View build(List<Product> products, List<Price> prices) {
    return build(products, prices, Map.of());
  }

  public static View build(List<Product> products, List<Price> prices, Map<String, Coupon> coupons) {
    Map<String, Region> regions = new TreeMap<>();
    List<Product> ours = products.stream().filter(Product::active).filter(Catalog::isOurs).sorted(Comparator.comparingInt(Catalog::order)).toList();

    List<Map<String, Object>> plans = new ArrayList<>();
    for (Product product : ours) {
      PlanKind kind = kindOf(product);
      if (kind == PlanKind.EXTRA_CHILD || kind == PlanKind.ADMIN_ONLY) continue;
      // One product a plan: while a plan moves to a new product, the one that names its tier.
      if (!product.equals(productOf(ours, tierOf(product)))) continue;
      Map<String, Object> plan = Json.map(
          Fields.ID, product.id(),
          Fields.KIND, kind.wire(),
          Fields.TIER, tierOf(product) == null ? null : tierOf(product).wire(),
          Fields.NAME, perLang((lang) -> text(product, NAME, lang, product.name())),
          Fields.TAGLINE, perLang((lang) -> text(product, TAGLINE, lang, null)),
          Fields.BADGE, perLang((lang) -> text(product, BADGE, lang, null)),
          Fields.FEATURES, perLang((lang) -> features(product, lang)),
          Fields.FACTS, facts(product),
          Fields.INTRO, introView(product, coupons),
          Fields.RETENTION, couponView(product, RETENTION_COUPON, coupons),
          Fields.PRICES, pricesOf(product.id(), prices, regions),
          Fields.EXTRA_CHILD, ours.stream()
              .filter((extra) -> kindOf(extra) == PlanKind.EXTRA_CHILD && addsTo(ours, extra, product))
              .findFirst()
              .map((extra) -> pricesOf(extra.id(), prices, regions))
              .orElse(List.of()));
      plans.add(plan);
    }
    return new View(List.copyOf(regions.values()), plans, List.copyOf(products), List.copyOf(prices), Map.copyOf(coupons));
  }

  /**
   * The region of a visitor from `country`: the one that names it, else the
   * fallback. Null when the country is not known (off Vercel) — the page then
   * shows its language's region.
   */
  public static Region regionFor(List<Region> regions, String country) {
    if (country == null || country.isBlank()) return null;
    String code = country.toUpperCase(Locale.ROOT);
    for (Region region : regions) if (region.countries().contains(code)) return region;
    return regions.stream().filter(Region::fallback).findFirst().orElse(null);
  }

  /** A region as the clients read it. */
  public static Map<String, Object> regionView(Region region) {
    return Json.map(Fields.ID, region.id(), Fields.CURRENCY, region.currency(), Fields.COUNTRIES, region.countries(), Fields.FALLBACK, region.fallback(), Fields.LANGS, region.langs());
  }

  private static boolean isOurs(Product product) {
    return APP_VALUE.equals(meta(product, APP)) && kindOf(product) != null;
  }

  private static PlanKind kindOf(Product product) {
    return Wire.of(PlanKind.class, meta(product, KIND));
  }

  /** Which plan a product is; null — none of ours, or the extra child's. */
  public static PlanTier tierOf(Product product) {
    if (!APP_VALUE.equals(meta(product, APP))) return null;
    PlanKind kind = kindOf(product);
    if (kind == null || kind == PlanKind.EXTRA_CHILD) return null;
    PlanTier named = Wire.of(PlanTier.class, meta(product, TIER));
    if (named != null) return named;
    return switch (kind) {
      case FREE -> PlanTier.FREE;
      case PAID -> PlanTier.FAMILY;
      default -> PlanTier.MAX;
    };
  }

  /** Which plan a product of the catalogue is, or null. */
  public static PlanTier tierOf(View view, String productId) {
    return view.products().stream().filter((p) -> p.id().equals(productId)).findFirst().map(Catalog::tierOf).orElse(null);
  }

  /** The active product of a plan — one that names its tier before one that only is of its kind. */
  private static Product productOf(View view, PlanTier tier) {
    return productOf(view.products(), tier);
  }

  private static Product productOf(List<Product> products, PlanTier tier) {
    Product byKind = null;
    for (Product product : products) {
      if (!product.active() || tierOf(product) != tier) continue;
      if (meta(product, TIER) != null) return product;
      if (byKind == null) byKind = product;
    }
    return byKind;
  }

  /** An extra child adds to every product of the plan it names: while Family moves to a new product, to both. */
  private static boolean addsTo(List<Product> products, Product extra, Product plan) {
    String id = meta(extra, PLAN);
    if (plan.id().equals(id)) return true;
    PlanTier named = products.stream().filter((p) -> p.id().equals(id)).findFirst().map(Catalog::tierOf).orElse(null);
    return named != null && named == tierOf(plan);
  }

  /** A plan's name in every language, as Stripe has it; null — Stripe has no such plan. */
  public static Map<String, String> namesOf(View view, PlanTier tier) {
    Product product = productOf(view, tier);
    return product == null ? null : perLang((lang) -> text(product, NAME, lang, product.name()));
  }

  /** The id of a plan's active product, or null. */
  public static String planId(View view, PlanTier tier) {
    Product product = productOf(view, tier);
    return product == null ? null : product.id();
  }

  private static int order(Product product) {
    try {
      return Integer.parseInt(meta(product, ORDER));
    } catch (NumberFormatException | NullPointerException err) {
      return Integer.MAX_VALUE;
    }
  }

  private static String meta(Product product, String key) {
    return product.metadata() == null ? null : product.metadata().get(key);
  }

  private static String text(Product product, String prefix, Lang lang, String fallback) {
    String own = meta(product, prefix + lang.wire());
    return own == null || own.isBlank() ? fallback : own.strip();
  }

  /** A plan's name in a language («Сімейний»), as the catalogue gives it; the product id when it is not in the catalogue. */
  public static String planName(View view, String productId, Lang lang) {
    for (Product product : view.products()) {
      if (product.id().equals(productId)) return text(product, NAME, lang, product.name());
    }
    return productId;
  }

  /** What a plan includes in a language, line by line (its card on the prices page); empty when it is not in the catalogue. */
  public static List<String> features(View view, String productId, Lang lang) {
    for (Product product : view.products()) {
      if (product.id().equals(productId)) return features(product, lang);
    }
    return List.of();
  }

  private static List<String> features(Product product, Lang lang) {
    List<String> lines = new ArrayList<>();
    for (int n = 1; n <= MAX_FEATURES; n++) {
      String line = meta(product, FEATURE + n + LANG_SEPARATOR + lang.wire());
      // A key may hold several lines: a product has room for 50 keys.
      if (line != null) for (String part : line.split(LINES)) if (!part.isBlank()) lines.add(part.strip());
    }
    return lines.isEmpty() && product.marketingFeatures() != null ? product.marketingFeatures() : lines;
  }

  private static Map<String, Object> facts(Product product) {
    Map<String, Object> out = new LinkedHashMap<>();
    for (PlanFact fact : PlanFact.values()) {
      String raw = meta(product, fact.getMetadataKey());
      if (raw == null) continue;
      try {
        out.put(fact.wire(), Integer.parseInt(raw.strip()));
      } catch (NumberFormatException err) {
        /* not a number: left out */
      }
    }
    return out;
  }

  private static <T> Map<String, T> perLang(java.util.function.Function<Lang, T> of) {
    Map<String, T> out = new LinkedHashMap<>();
    for (Lang lang : Lang.values()) out.put(lang.wire(), of.apply(lang));
    return out;
  }

  /** A product's active prices with a region, each `{ region, period, amount, currency }`; their regions are noted on the way. */
  private static List<Map<String, Object>> pricesOf(String productId, List<Price> prices, Map<String, Region> regions) {
    List<Map<String, Object>> out = new ArrayList<>();
    for (Price price : prices) {
      if (!price.active() || !productId.equals(price.productId())) continue;
      BillingPeriod period = Wire.of(BillingPeriod.class, price.interval());
      String region = price.metadata() == null ? null : price.metadata().get(REGION);
      if (period == null || region == null || region.isBlank()) continue;
      String id = region.strip().toUpperCase(Locale.ROOT);
      String currency = price.currency().toUpperCase(Locale.ROOT);
      regions.putIfAbsent(id, new Region(id, currency, list(price.metadata().get(COUNTRIES), true), TRUE.equals(price.metadata().get(FALLBACK)), list(price.metadata().get(LANGS), false)));
      // Tax is in the price unless Stripe says it is added on top (the US: sales tax by state).
      out.add(Json.map(Fields.REGION, id, Fields.PERIOD, period.wire(), Fields.AMOUNT, price.amount(), Fields.CURRENCY, currency, Fields.TAX_INCLUDED, !EXCLUSIVE.equals(price.taxBehavior())));
    }
    return out;
  }

  private static List<String> list(String raw, boolean upper) {
    if (raw == null || raw.isBlank()) return List.of();
    return Arrays.stream(raw.split(LIST_SEPARATOR)).map(String::strip).filter((s) -> !s.isEmpty()).map((s) -> upper ? s.toUpperCase(Locale.ROOT) : s.toLowerCase(Locale.ROOT)).toList();
  }
}
