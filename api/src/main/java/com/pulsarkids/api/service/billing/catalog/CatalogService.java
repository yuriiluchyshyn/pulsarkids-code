package com.pulsarkids.api.service.billing.catalog;


import com.pulsarkids.api.core.billing.CatalogCoupons;
import com.pulsarkids.api.core.billing.CatalogPrices;
import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.marketing.showcase.ShowcaseService;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.core.marketing.Showcase;
import com.pulsarkids.api.core.plans.PlanGames;
import com.pulsarkids.api.core.plans.PlanLines;
import com.pulsarkids.api.core.plans.PlanRights;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.model.billing.PlanFact;
import com.pulsarkids.api.model.marketing.ShowcaseAudience;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.marketing.settings.AvailabilityService;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.pulsarkids.api.service.plans.PlansService;
import com.stripe.StripeClient;
import com.stripe.exception.StripeException;
import com.stripe.model.Price;
import com.stripe.model.Product;
import com.stripe.param.PriceListParams;
import com.stripe.param.ProductListParams;
import java.util.ArrayList;
import java.util.List;
import java.util.EnumMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * The plans, their prices and what they include, as Stripe has them (`Catalog`): a running instance reads them at most
 * every five minutes, so an edit in the Dashboard reaches the pages within that. What each audience is shown of them
 * (the showcase) is here too.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CatalogService {
  private static final long CATALOG_TTL_MS = 5 * 60_000;

  /** The catalogue of one side, and when it was read. */
  private static final class Kept {
    volatile Catalog.View catalog;
    volatile long at;
  }

  private final Map<BillingMode, Kept> kept = new EnumMap<>(Map.of(BillingMode.TEST, new Kept(), BillingMode.LIVE, new Kept()));
  private static final long PAGE = 100;

  private final AvailabilityService availability;
  private final SettingsService siteSettings;
  private final ShowcaseService showcase;
  private final PlansService planRights;
  private final BillingService billing;

  /** The next read of a side's catalogue asks Stripe anew. */
  public void readAnew(BillingMode mode) {
    kept.get(mode).at = 0;
  }

  /** The plans as the chosen side has them, at most five minutes old. Throws when Stripe cannot be read and nothing was read before. */
  public Catalog.View catalog() throws StripeException {
    return catalog(billing.mode());
  }

  public Catalog.View catalog(BillingMode mode) throws StripeException {
    Kept side = this.kept.get(mode);
    Catalog.View kept = side.catalog;
    if (kept != null && System.currentTimeMillis() - side.at < CATALOG_TTL_MS) return kept;
    try {
      Catalog.View read = readCatalog(billing.client(mode));
      side.catalog = read;
      side.at = System.currentTimeMillis();
      return read;
    } catch (StripeException err) {
      // A stale catalogue is better than no prices at all.
      if (kept != null) {
        log.error("[billing] catalogue not refreshed, the old one stays: {}", err.getMessage());
        return kept;
      }
      throw err;
    }
  }

  /**
   * The catalogue for a visitor from `country`: theirs is `region`; the plans as the showcase offers them now (a period
   * switched off is not there, a period on promotion starts with the season's coupon — `CatalogCoupons.offered`), and the
   * showcase itself (`showcase()`).
   */
  public Map<String, Object> plansFor(String country, ShowcaseAudience audience) throws StripeException {
    Catalog.View view = catalog();
    Catalog.Region region = CatalogPrices.regionFor(view.regions(), country);
    Showcase.Storefront storefront = showcase.active().of(audience);
    Map<String, Object> shown = showcase(view, storefront);
    shown.put(Fields.MONTH, storefront.month().wire());
    shown.put(Fields.YEAR, storefront.year().wire());
    return Json.map(
        Fields.COUNTRY, country,
        BillingFields.REGION, region == null ? null : region.id(),
        Fields.REGIONS, view.regions().stream().map(CatalogPrices::regionView).toList(),
        Fields.PLANS, shown(CatalogCoupons.offered(view, storefront::of), audience, availability.availabilityOf(country)),
        Fields.SHOWCASE, shown);
  }

  /** The plans shown to an audience: those the owner shows on the site, or in the game's window of plans; each with how many games it opens. */
  private List<Map<String, Object>> shown(List<Map<String, Object>> plans, ShowcaseAudience audience, Map<String, Object> availability) {
    List<Map<String, Object>> out = new ArrayList<>();
    for (Map<String, Object> plan : plans) {
      PlanTier tier = Wire.of(PlanTier.class, (String) plan.get(Fields.TIER));
      PlanRights rights = tier == null ? null : planRights.of(tier);
      if (audience == ShowcaseAudience.SITE) {
        if (rights != null && !rights.onSite()) continue;
      }
      Map<String, Object> copy = new java.util.LinkedHashMap<>(plan);
      if (rights != null) {
        copy.put(Fields.GAMES, PlanGames.counts(rights, availability));
        // The lines of the card as the plan's rights stand now.
        if (plan.get(Fields.FEATURES) instanceof Map<?, ?> features) copy.put(Fields.FEATURES, PlanLines.shown(features, rights));
      }
      // The cabinet names the family's own plan even where it is not offered.
      if (audience != ShowcaseAudience.SITE) copy.put(BillingFields.OFFERED, rights == null || rights.onPaywall());
      out.add(copy);
    }
    return out;
  }

  /**
   * What the clients dress themselves in now — `{ siteTheme, ticker: { enabled, discountPercent, autoDiscountPercent } }`
   * (`/api/health`, `/api/state`, `/api/site/visitor`). With the paid mode off, or no Stripe, nothing of a season:
   * Classic and no ticker. The ticker says «up to N %»: the owner's own N, else the largest discount on offer
   * (`CatalogCoupons.promoPercent`); with neither it is not shown.
   */
  public Map<String, Object> showcase(ShowcaseAudience audience) {
    if (!siteSettings.paidModeOn() || !billing.configured()) return showcase(null, Showcase.CLASSIC);
    return showcaseOf(showcase.active().of(audience));
  }

  /** The same of a storefront, whether or not the paid mode is on — the admin panel's preview. */
  public Map<String, Object> showcaseOf(Showcase.Storefront storefront) {
    if (!billing.configured()) return showcase(null, storefront);
    try {
      return showcase(catalog(), storefront);
    } catch (StripeException err) {
      log.error("[showcase] catalogue not read: {}", err.getMessage());
      return showcase(null, storefront);
    }
  }

  private static Map<String, Object> showcase(Catalog.View view, Showcase.Storefront storefront) {
    int auto = view == null ? 0 : CatalogCoupons.promoPercent(view, storefront::of);
    Integer percent = storefront.discount() != null ? storefront.discount() : auto > 0 ? Integer.valueOf(auto) : null;
    boolean on = storefront.ticker() && percent != null;
    return Json.map(
        BillingFields.SITE_THEME, storefront.theme().wire(),
        Fields.TICKER, Json.map(Fields.ENABLED, on, Fields.DISCOUNT_PERCENT, on ? percent : null, BillingFields.AUTO_DISCOUNT_PERCENT, auto));
  }

  private Catalog.View readCatalog(StripeClient client) throws StripeException {
    List<Catalog.Product> products = new ArrayList<>();
    for (Product product : client.v1().products().list(ProductListParams.builder().setActive(true).setLimit(PAGE).build()).autoPagingIterable()) {
      List<String> marketing = product.getMarketingFeatures() == null ? List.of() : product.getMarketingFeatures().stream().map(Product.MarketingFeature::getName).toList();
      products.add(new Catalog.Product(product.getId(), product.getName(), Boolean.TRUE.equals(product.getActive()), product.getMetadata(), marketing));
    }
    List<Catalog.Price> prices = new ArrayList<>();
    for (Price price : client.v1().prices().list(PriceListParams.builder().setActive(true).setType(PriceListParams.Type.RECURRING).setLimit(PAGE).build()).autoPagingIterable()) {
      if (price.getUnitAmount() == null || price.getRecurring() == null) continue;
      prices.add(new Catalog.Price(price.getId(), price.getProduct(), price.getCurrency(), price.getRecurring().getInterval(), price.getUnitAmount(), Boolean.TRUE.equals(price.getActive()), price.getMetadata(), price.getTaxBehavior()));
    }
    // The coupons new subscriptions start with (`intro_coupon_<period>`): read so the cards can say them, and so a
    // coupon the owner deleted or let run out is never applied.
    Map<String, Catalog.Coupon> coupons = new java.util.HashMap<>();
    for (String id : CatalogCoupons.introCouponIds(products)) {
      try {
        com.stripe.model.Coupon coupon = client.v1().coupons().retrieve(id);
        double percent = coupon.getPercentOff() == null ? 0 : coupon.getPercentOff().doubleValue();
        Integer months = coupon.getDurationInMonths() == null ? null : coupon.getDurationInMonths().intValue();
        coupons.put(id, new Catalog.Coupon(id, percent, months, Boolean.TRUE.equals(coupon.getValid())));
      } catch (com.stripe.exception.InvalidRequestException err) {
        log.error("[billing] coupon {} named by the catalogue is not in Stripe: {}", id, err.getMessage());
      }
    }
    return Catalog.build(products.stream().map(this::withRights).toList(), prices, coupons);
  }

  /** A product with the numbers of its plan's rights (`wk_plans`) over what its metadata says: the children, the day's minutes. */
  private Catalog.Product withRights(Catalog.Product product) {
    PlanTier tier = CatalogProducts.tierOf(product);
    if (tier == null) return product;
    PlanRights rights = planRights.of(tier);
    Map<String, String> meta = new java.util.HashMap<>(product.metadata());
    meta.put(PlanFact.CHILDREN_INCLUDED.getMetadataKey(), String.valueOf(rights.childrenIncluded()));
    if (rights.timeControl() || rights.dailyMinutes() == null) meta.remove(PlanFact.DAILY_MINUTES.getMetadataKey());
    else meta.put(PlanFact.DAILY_MINUTES.getMetadataKey(), String.valueOf(rights.dailyMinutes()));
    return new Catalog.Product(product.id(), product.name(), product.active(), meta, product.marketingFeatures());
  }

  /** The catalogues are read anew: what a plan's rights say of its children or minutes changed. */
  public void forgetCatalog() {
    for (Kept side : kept.values()) side.catalog = null;
  }
}
