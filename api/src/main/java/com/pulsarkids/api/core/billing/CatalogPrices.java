package com.pulsarkids.api.core.billing;

import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.billing.Catalog.Price;
import com.pulsarkids.api.core.billing.Catalog.Product;
import com.pulsarkids.api.core.billing.Catalog.Region;
import com.pulsarkids.api.core.billing.Catalog.View;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.plans.PlanTier;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/** The prices of the catalogue by region and period, and the region of a country. */
@Slf4j
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class CatalogPrices {
  private static final String REGION = "region";

  private static final String COUNTRIES = "countries";

  private static final String FALLBACK = "fallback";

  private static final String LANGS = "langs";

  private static final String TRUE = "true";

  /** Stripe's word for a price the tax is added on top of. */
  private static final String EXCLUSIVE = "exclusive";

  /** A price of the catalogue by its Stripe id, or null. */
  public static Price priceById(View view, String priceId) {
    return view.prices().stream().filter((price) -> price.id().equals(priceId)).findFirst().orElse(null);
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
    Product free = CatalogProducts.productOf(view, tier);
    if (free == null || region == null) return null;
    Price own = priceFor(view.prices(), free.id(), region.toUpperCase(Locale.ROOT), BillingPeriod.MONTH);
    if (own != null) return own;
    String fallback = view.regions().stream().filter(Region::fallback).map(Region::id).findFirst().orElse(null);
    return fallback == null ? null : priceFor(view.prices(), free.id(), fallback, BillingPeriod.MONTH);
  }

  /** The region a price is of (its metadata), or null. */
  public static String regionOf(Price price) {
    String region = price.metadata() == null ? null : price.metadata().get(REGION);
    return region == null ? null : region.strip().toUpperCase(Locale.ROOT);
  }

  static Price priceFor(List<Price> prices, String productId, String region, BillingPeriod period) {
    for (Price price : prices) {
      if (!price.active() || !productId.equals(price.productId()) || price.metadata() == null) continue;
      String own = price.metadata().get(REGION);
      if (own != null && own.strip().equalsIgnoreCase(region) && period == Wire.of(BillingPeriod.class, price.interval())) return price;
    }
    return null;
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
    return Json.map(Fields.ID, region.id(), Fields.CURRENCY, region.currency(), Fields.COUNTRIES, region.countries(), BillingFields.FALLBACK, region.fallback(), Fields.LANGS, region.langs());
  }

  /** A product's active prices with a region, each `{ region, period, amount, currency }`; their regions are noted on the way. */
  static List<Map<String, Object>> pricesOf(String productId, List<Price> prices, Map<String, Region> regions) {
    List<Map<String, Object>> out = new ArrayList<>();
    for (Price price : prices) {
      if (!price.active() || !productId.equals(price.productId())) continue;
      BillingPeriod period = Wire.of(BillingPeriod.class, price.interval());
      String region = price.metadata() == null ? null : price.metadata().get(REGION);
      if (period == null || region == null || region.isBlank()) continue;
      String id = region.strip().toUpperCase(Locale.ROOT);
      String currency = price.currency().toUpperCase(Locale.ROOT);
      regions.putIfAbsent(id, new Region(id, currency, Catalog.list(price.metadata().get(COUNTRIES), true), TRUE.equals(price.metadata().get(FALLBACK)), Catalog.list(price.metadata().get(LANGS), false)));
      // Tax is in the price unless Stripe says it is added on top (the US: sales tax by state).
      out.add(Json.map(BillingFields.REGION, id, Fields.PERIOD, period.wire(), Fields.AMOUNT, price.amount(), Fields.CURRENCY, currency, BillingFields.TAX_INCLUDED, !EXCLUSIVE.equals(price.taxBehavior())));
    }
    return out;
  }
}
