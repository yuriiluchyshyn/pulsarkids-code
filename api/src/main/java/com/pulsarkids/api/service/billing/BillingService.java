package com.pulsarkids.api.service.billing;

import com.pulsarkids.api.service.marketing.MarketingService;
import com.pulsarkids.api.service.marketing.ShowcaseService;
import com.pulsarkids.api.service.plans.PlansService;
import com.pulsarkids.api.core.billing.Billing;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.model.billing.PlanFact;
import com.pulsarkids.api.core.plans.PlanGames;
import com.pulsarkids.api.core.plans.PlanLines;
import com.pulsarkids.api.core.plans.PlanRights;
import com.pulsarkids.api.core.marketing.Showcase;
import com.pulsarkids.api.model.marketing.ShowcaseAudience;
import com.pulsarkids.api.common.env.Vars;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.model.Fields;
import com.stripe.StripeClient;
import com.stripe.exception.StripeException;
import com.stripe.model.Account;
import com.stripe.model.Price;
import com.stripe.model.Product;
import com.stripe.model.checkout.Session;
import com.stripe.param.PriceListParams;
import com.stripe.param.ProductListParams;
import com.stripe.param.tax.RegistrationListParams;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * The way to Stripe (billing spec §6). Stripe has two sides that share
 * nothing — the sandbox (`STRIPE_SECRET_KEY`, …) and real money
 * (`STRIPE_LIVE_SECRET_KEY`, …) — and the owner chooses which the families pay
 * through (`/admin/settings`, `MarketingService.stripeMode`). Every call without
 * a mode is on the chosen side; Stripe's webhooks name their own side (an
 * event's `livemode`), so a subscription of the other side still follows it.
 * One `StripeClient` per side and running instance, made when first needed;
 * without a key that side is simply off — nothing else of the API depends on it.
 *
 * The plans, their prices and what they include are Stripe's (`Catalog`); a
 * running instance reads them at most every five minutes, so an edit in the
 * Dashboard reaches the pages within that.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class BillingService {
  private static final long CATALOG_TTL_MS = 5 * 60_000;
  private static final long PAGE = 100;

  /** Stripe's word for settings that are complete. */
  private static final String ACTIVE = "active";
  /** The language of the page the family paid on — the one its invoices are mailed in. */
  public static final String META_LANG = "lang";
  private static final SecureRandom RANDOM = new SecureRandom();

  private final MarketingService marketing;
  private final ShowcaseService showcase;
  private final PlansService planRights;

  /** What is kept of one side of Stripe: its client, its catalogue and whether its tax is ready. */
  private static final class Side {
    volatile Boolean taxReady;
    volatile long taxReadyAt;
    volatile StripeClient client;
    volatile Catalog.View catalog;
    volatile long catalogAt;
  }

  private final Map<BillingMode, Side> sides = new EnumMap<>(Map.of(BillingMode.TEST, new Side(), BillingMode.LIVE, new Side()));

  /** The side of Stripe the families pay through now. */
  public BillingMode mode() {
    return marketing.stripeMode();
  }

  /** The secret key of a side — only one that really opens that side (a live key is never taken for the sandbox, nor the other way). */
  static String secretKey(BillingMode mode) {
    String key = Env.get(mode == BillingMode.LIVE ? Vars.STRIPE_LIVE_SECRET_KEY : Vars.STRIPE_SECRET_KEY);
    return key == null || key.isBlank() || Billing.modeOf(key.strip()) != mode ? null : key.strip();
  }

  /** The webhook's signing secret of a side, or null. */
  public static String webhookSecret(BillingMode mode) {
    String secret = Env.get(mode == BillingMode.LIVE ? Vars.STRIPE_LIVE_WEBHOOK_SECRET : Vars.STRIPE_WEBHOOK_SECRET);
    return secret == null || secret.isBlank() ? null : secret.strip();
  }

  /** Whether the chosen side has a key. */
  public boolean configured() {
    return configured(mode());
  }

  public boolean configured(BillingMode mode) {
    return secretKey(mode) != null;
  }

  /** The chosen side's client, or null when it has no key. */
  /** The Stripe account each side's key opens (`acct_…`), asked once — for the addresses of Stripe's dashboard. */
  private final java.util.Map<BillingMode, String> accountIds = new java.util.concurrent.ConcurrentHashMap<>();

  /** The id of the Stripe account of a side, or null when Stripe cannot be asked. */
  public String accountId(BillingMode mode) {
    if (!configured(mode)) return null;
    String known = accountIds.get(mode);
    if (known != null) return known;
    try {
      String id = client(mode).v1().accounts().retrieveCurrent().getId();
      accountIds.put(mode, id);
      return id;
    } catch (StripeException err) {
      log.error("[billing] Stripe account ({}) not read: {}", mode.wire(), err.getMessage());
      return null;
    }
  }

  public StripeClient client() {
    return client(mode());
  }

  public StripeClient client(BillingMode mode) {
    Side side = sides.get(mode);
    StripeClient made = side.client;
    if (made != null || !configured(mode)) return made;
    synchronized (side) {
      if (side.client == null) side.client = new StripeClient(secretKey(mode));
      return side.client;
    }
  }

  /** The plans as the chosen side has them, at most five minutes old. Throws when Stripe cannot be read and nothing was read before. */
  public Catalog.View catalog() throws StripeException {
    return catalog(mode());
  }

  public Catalog.View catalog(BillingMode mode) throws StripeException {
    Side side = sides.get(mode);
    Catalog.View kept = side.catalog;
    if (kept != null && System.currentTimeMillis() - side.catalogAt < CATALOG_TTL_MS) return kept;
    try {
      Catalog.View read = readCatalog(client(mode));
      side.catalog = read;
      side.catalogAt = System.currentTimeMillis();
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
   * switched off is not there, a period on promotion starts with the season's coupon — `Catalog.offered`), and the
   * showcase itself (`showcase()`).
   */
  public Map<String, Object> plansFor(String country, ShowcaseAudience audience) throws StripeException {
    Catalog.View view = catalog();
    Catalog.Region region = Catalog.regionFor(view.regions(), country);
    Showcase.Storefront storefront = showcase.active().of(audience);
    Map<String, Object> shown = showcase(view, storefront);
    shown.put(Fields.MONTH, storefront.month().wire());
    shown.put(Fields.YEAR, storefront.year().wire());
    return Json.map(
        Fields.COUNTRY, country,
        Fields.REGION, region == null ? null : region.id(),
        Fields.REGIONS, view.regions().stream().map(Catalog::regionView).toList(),
        Fields.PLANS, shown(Catalog.offered(view, storefront::of), audience, marketing.availabilityOf(country)),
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
      if (audience != ShowcaseAudience.SITE) copy.put(Fields.OFFERED, rights == null || rights.onPaywall());
      out.add(copy);
    }
    return out;
  }

  /**
   * What the clients dress themselves in now — `{ siteTheme, ticker: { enabled, discountPercent, autoDiscountPercent } }`
   * (`/api/health`, `/api/state`, `/api/site/visitor`). With the paid mode off, or no Stripe, nothing of a season:
   * Classic and no ticker. The ticker says «up to N %»: the owner's own N, else the largest discount on offer
   * (`Catalog.promoPercent`); with neither it is not shown.
   */
  public Map<String, Object> showcase(ShowcaseAudience audience) {
    if (!marketing.paidModeOn() || !configured()) return showcase(null, Showcase.CLASSIC);
    return showcaseOf(showcase.active().of(audience));
  }
  /** The same of a storefront, whether or not the paid mode is on — the admin panel's preview. */
  public Map<String, Object> showcaseOf(Showcase.Storefront storefront) {
    if (!configured()) return showcase(null, storefront);
    try {
      return showcase(catalog(), storefront);
    } catch (StripeException err) {
      log.error("[showcase] catalogue not read: {}", err.getMessage());
      return showcase(null, storefront);
    }
  }
  private static Map<String, Object> showcase(Catalog.View view, Showcase.Storefront storefront) {
    int auto = view == null ? 0 : Catalog.promoPercent(view, storefront::of);
    Integer percent = storefront.discount() != null ? storefront.discount() : auto > 0 ? Integer.valueOf(auto) : null;
    boolean on = storefront.ticker() && percent != null;
    return Json.map(
        Fields.SITE_THEME, storefront.theme().wire(),
        Fields.TICKER, Json.map(Fields.ENABLED, on, Fields.DISCOUNT_PERCENT, on ? percent : null, Fields.AUTO_DISCOUNT_PERCENT, auto));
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
    for (String id : Catalog.introCouponIds(products)) {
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
    PlanTier tier = Catalog.tierOf(product);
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
    for (Side side : sides.values()) side.catalog = null;
  }

  // ---------------------------------------------------------------------------
  // Checkout
  // ---------------------------------------------------------------------------

  /** How a checkout ended: Stripe's `status` (open, complete, expired) and the address the family gave. */
  public Map<String, Object> checkoutStatus(String sessionId) throws StripeException {
    Session session = client().v1().checkout().sessions().retrieve(sessionId);
    String email = session.getCustomerDetails() == null ? null : session.getCustomerDetails().getEmail();
    return Json.map(Fields.STATUS, session.getStatus(), Fields.EMAIL, email);
  }

  /** The chosen side's publishable key the page initialises Stripe.js with — public by design. */
  public String publishableKey() {
    return publishableKey(mode());
  }

  static String publishableKey(BillingMode mode) {
    String key = Env.get(mode == BillingMode.LIVE ? Vars.STRIPE_LIVE_PUBLISHABLE_KEY : Vars.STRIPE_PUBLISHABLE_KEY);
    if (mode == BillingMode.TEST && (key == null || key.isBlank())) key = Env.get(Vars.VITE_STRIPE_PUBLISHABLE_KEY);
    return key == null || key.isBlank() || Billing.modeOf(key.strip()) != mode ? null : key.strip();
  }

  /**
   * Whether Stripe Tax may be switched on: its settings are complete and the
   * account has at least one active registration. Read at most every five minutes.
   */
  public boolean taxReady() {
    Side side = sides.get(mode());
    Boolean kept = side.taxReady;
    if (kept != null && System.currentTimeMillis() - side.taxReadyAt < CATALOG_TTL_MS) return kept;
    StripeClient client = client();
    boolean ready;
    try {
      ready = ACTIVE.equals(client.v1().tax().settings().retrieve().getStatus())
          && !client.v1().tax().registrations().list(RegistrationListParams.builder().setStatus(RegistrationListParams.Status.ACTIVE).setLimit(1L).build()).getData().isEmpty();
    } catch (StripeException err) {
      log.error("[billing] tax settings not read: {}", err.getMessage());
      ready = false;
    }
    side.taxReady = ready;
    side.taxReadyAt = System.currentTimeMillis();
    return ready;
  }

  /** Letters for the label of a checkout in Stripe's Dashboard. */
  static String randomLetters(int count) {
    StringBuilder out = new StringBuilder(count);
    for (int i = 0; i < count; i++) out.append((char) ('a' + RANDOM.nextInt(26)));
    return out.toString();
  }

  /**
   * What the admin panel shows of the connection: which side is chosen, and for
   * each side whether its keys are set, the account its key opens, and how many
   * plans and regions its catalogue has. Never a key.
   */
  public Map<String, Object> status() {
    BillingMode chosen = marketing.stripeModeStored();
    Map<String, Object> each = new java.util.LinkedHashMap<>();
    for (BillingMode mode : BillingMode.values()) each.put(mode.wire(), sideStatus(mode));
    @SuppressWarnings("unchecked")
    Map<String, Object> current = (Map<String, Object>) each.get(chosen.wire());
    Map<String, Object> out = new java.util.LinkedHashMap<>(current);
    out.put(Fields.MODE, chosen.wire());
    out.put(Fields.MODES, each);
    return out;
  }

  private Map<String, Object> sideStatus(BillingMode mode) {
    boolean keys = configured(mode);
    Map<String, Object> ready = Json.map(
        Fields.SECRET, keys,
        Fields.PUBLISHABLE, publishableKey(mode) != null,
        Fields.WEBHOOK, webhookSecret(mode) != null);
    if (!keys) return Json.map(Fields.CONFIGURED, false, Fields.KEYS, ready);
    try {
      Account account = client(mode).v1().accounts().retrieveCurrent();
      String name = account.getSettings() != null && account.getSettings().getDashboard() != null ? account.getSettings().getDashboard().getDisplayName() : null;
      sides.get(mode).catalogAt = 0; // the owner asked: read Stripe anew
      Catalog.View view = catalog(mode);
      return Json.map(
          Fields.CONFIGURED, true,
          Fields.OK, true,
          Fields.KEYS, ready,
          Fields.ACCOUNT, Json.map(Fields.ID, account.getId(), Fields.NAME, name, Fields.COUNTRY, account.getCountry()),
          // Real money only once Stripe let the account charge cards (activation done in the Dashboard).
          Fields.CHARGES, Boolean.TRUE.equals(account.getChargesEnabled()),
          Fields.PLANS, view.plans().size(),
          Fields.REGIONS, view.regions().stream().map(Catalog.Region::id).toList());
    } catch (StripeException err) {
      log.error("[billing] Stripe ({}) not reached: {}", mode.wire(), err.getMessage());
      return Json.map(Fields.CONFIGURED, true, Fields.OK, false, Fields.KEYS, ready, Fields.DETAIL, err.getMessage());
    }
  }

  /** Whether a side can take payments now: its three keys are set. The admin panel refuses to choose one that cannot. */
  public boolean ready(BillingMode mode) {
    return configured(mode) && publishableKey(mode) != null && webhookSecret(mode) != null;
  }
}
