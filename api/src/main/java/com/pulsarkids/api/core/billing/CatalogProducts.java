package com.pulsarkids.api.core.billing;

import static com.pulsarkids.api.core.billing.CatalogWords.KIND;
import static com.pulsarkids.api.core.billing.CatalogWords.NAME;
import static com.pulsarkids.api.core.billing.CatalogWords.TIER;

import com.pulsarkids.api.core.billing.Catalog.Product;
import com.pulsarkids.api.core.billing.Catalog.View;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.PlanFact;
import com.pulsarkids.api.model.plans.PlanKind;
import com.pulsarkids.api.model.plans.PlanTier;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * What a product's metadata says: whether it is ours, its tier and kind, its names, lines and numbers in each
 * language.
 */
@Slf4j
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class CatalogProducts {
  private static final String APP = "app";

  private static final String APP_VALUE = "pulsar-kids";

  private static final String ORDER = "order";

  private static final String PLAN = "plan";
  /** The free plan only: whose rights a demo's week has (`basic`). */
  private static final String DEMO_PLAN = "demo_plan";

  private static final String FEATURE = "feature_";

  /** Between the lines of one `feature_<n>_<lang>`. */
  private static final String LINES = "\\|";

  private static final String LANG_SEPARATOR = "_";

  private static final int MAX_FEATURES = 20;

  /** What a product of the catalogue is, or null for one that is not ours. */
  public static PlanKind kindOf(View view, String productId) {
    return view.products().stream().filter((p) -> p.id().equals(productId) && isOurs(p)).findFirst().map(CatalogProducts::kindOf).orElse(null);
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

  /** The days a demo plays by `demo_plan`'s rights (the free plan's `demo_days`; 0 — no such week), or `fallback` when it does not say. */
  public static int demoDays(View view, int fallback) {
    Product free = activeFree(view);
    return free != null && facts(free).get(PlanFact.DEMO_DAYS.wire()) instanceof Integer n && n >= 0 ? n : fallback;
  }

  /** Whose rights a demo's week has (the free plan's `demo_plan`: basic | family), or `fallback` when it does not say. */
  public static PlanTier demoTier(View view, PlanTier fallback) {
    Product free = activeFree(view);
    PlanTier tier = free == null ? null : Wire.of(PlanTier.class, meta(free, DEMO_PLAN));
    return tier == null || tier == PlanTier.FREE || tier == PlanTier.MAX ? fallback : tier;
  }

  private static Product activeFree(View view) {
    return view.products().stream().filter((p) -> p.active() && isOurs(p) && tierOf(p) == PlanTier.FREE).findFirst().orElse(null);
  }

  /** The id of the paid plan of the catalogue (Family), or null. */
  public static String paidPlanId(View view) {
    Product family = productOf(view, PlanTier.FAMILY);
    return family == null ? null : family.id();
  }

  static boolean isOurs(Product product) {
    return APP_VALUE.equals(meta(product, APP)) && kindOf(product) != null;
  }

  static PlanKind kindOf(Product product) {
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
    return view.products().stream().filter((p) -> p.id().equals(productId)).findFirst().map(CatalogProducts::tierOf).orElse(null);
  }

  /** The active product of a plan — one that names its tier before one that only is of its kind. */
  static Product productOf(View view, PlanTier tier) {
    return productOf(view.products(), tier);
  }

  static Product productOf(List<Product> products, PlanTier tier) {
    Product byKind = null;
    for (Product product : products) {
      if (!product.active() || tierOf(product) != tier) continue;
      if (meta(product, TIER) != null) return product;
      if (byKind == null) byKind = product;
    }
    return byKind;
  }

  /** An extra child adds to every product of the plan it names: while Family moves to a new product, to both. */
  static boolean addsTo(List<Product> products, Product extra, Product plan) {
    String id = meta(extra, PLAN);
    if (plan.id().equals(id)) return true;
    PlanTier named = products.stream().filter((p) -> p.id().equals(id)).findFirst().map(CatalogProducts::tierOf).orElse(null);
    return named != null && named == tierOf(plan);
  }

  /** A plan's name in every language, as Stripe has it; null — Stripe has no such plan. */
  public static Map<String, String> namesOf(View view, PlanTier tier) {
    Product product = productOf(view, tier);
    return product == null ? null : Catalog.perLang((lang) -> text(product, NAME, lang, product.name()));
  }

  /** The id of a plan's active product, or null. */
  public static String planId(View view, PlanTier tier) {
    Product product = productOf(view, tier);
    return product == null ? null : product.id();
  }

  public static int rankOf(Product product) {
    try {
      return Integer.parseInt(meta(product, ORDER));
    } catch (NumberFormatException | NullPointerException err) {
      return Integer.MAX_VALUE;
    }
  }

  static String meta(Product product, String key) {
    return product.metadata() == null ? null : product.metadata().get(key);
  }

  static String text(Product product, String prefix, Lang lang, String fallback) {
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

  static List<String> features(Product product, Lang lang) {
    List<String> lines = new ArrayList<>();
    for (int n = 1; n <= MAX_FEATURES; n++) {
      String line = meta(product, FEATURE + n + LANG_SEPARATOR + lang.wire());
      // A key may hold several lines: a product has room for 50 keys.
      if (line != null) for (String part : line.split(LINES)) if (!part.isBlank()) lines.add(part.strip());
    }
    return lines.isEmpty() && product.marketingFeatures() != null ? product.marketingFeatures() : lines;
  }

  static Map<String, Object> facts(Product product) {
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
}
