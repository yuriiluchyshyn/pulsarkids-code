package com.pulsarkids.api.core.billing.subscription;

import com.pulsarkids.api.core.billing.CatalogPrices;
import com.pulsarkids.api.core.billing.CatalogProducts;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.ACTIVE;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.ENDED;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.FOUNDER_COUPON;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_AFTER_CANCEL;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_FREE_MONTHS;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_MOVED_REMOVE;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_PARENT;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_REMOVE_CHILDREN;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_RETENTION;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_SET_BY;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.SCHEDULE_ACTIVE;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.TRIALING;

import com.pulsarkids.api.common.text.Parse;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.core.plans.Plans;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.AfterCancel;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.model.billing.GiftSource;
import com.pulsarkids.api.model.billing.PlanChosen;
import com.pulsarkids.api.model.plans.Access;
import com.pulsarkids.api.model.plans.PlanKind;
import com.pulsarkids.api.model.plans.PlanTier;
import com.stripe.model.Coupon;
import com.stripe.model.Discount;
import com.stripe.model.Invoice;
import com.stripe.model.InvoiceLineItem;
import com.stripe.model.Subscription;
import com.stripe.model.SubscriptionItem;
import com.stripe.model.SubscriptionSchedule;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.IntFunction;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/** How Stripe's subscriptions of a customer read as a plan — pure functions, no Stripe calls. */
@Slf4j
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class PlanOf {
  /** A subscription in these was not begun yet: its first payment had not gone through. */
  private static final Set<String> NOT_BEGUN = Set.of("incomplete", "incomplete_expired");

  private static final String PRODUCT_FIELD = "product";

  private static final String PRICE_FIELD = "price";

  private static final String DATA_FIELD = "data";

  private static final String ITEMS_FIELD = "items";

  /** The fields of Stripe's `previous_attributes` a plan's beginning or change shows in. */
  private static final String STATUS_FIELD = "status";

  /** On the owner's «Безкоштовно 2 місяці»: how many months were given. */
  static final String META_GIFT_MONTHS = "gift_months";

  /** Stripe's status of a subscription whose trial ended with no card, set to pause then (the owner's 2 months). */
  static final String PAUSED = "paused";

  private static final String PERIOD_YEAR = "year";

  private static final String COUPON_FOREVER = "forever";

  /** Stripe's durations of a coupon: the next invoice only, or every invoice for ever. */
  private static final String COUPON_ONCE = "once";

  /** Stripe's statuses under which a subscription gives Family: in trial, paid, or a payment being retried. */
  private static final Set<String> GIVING = Set.of("trialing", "active", "past_due");

  /**
   * A customer's plan from its subscriptions: the current one (not ended) — Family before Basic —, and what it gives.
   * With none current, a customer that had one has Basic (a Family that ended falls back to it; progress stays), and
   * one that never had any has chosen nothing yet.
   */
  public static Plan planOf(BillingMode mode, String customerId, List<Subscription> subscriptions, Catalog.View view) {
    Subscription current = null;
    PlanTier currentTier = PlanTier.FREE;
    for (Subscription subscription : subscriptions) {
      if (ENDED.contains(subscription.getStatus())) continue;
      // The owner's 2 months, given before they were taken away, paused at their end: the free plan.
      if (PAUSED.equals(subscription.getStatus()) && giftMonths(subscription)) continue;
      SubscriptionItem held = heldItem(subscription, view);
      PlanTier tier = held == null ? PlanTier.FREE : CatalogProducts.tierOf(view, held.getPrice().getProduct());
      if (current == null || tier.compareTo(currentTier) > 0) {
        current = subscription;
        currentTier = tier;
      }
    }
    if (current == null) return Plan.none(mode, customerId, !subscriptions.isEmpty());
    Instant trialEnd = current.getTrialEnd() == null ? null : Instant.ofEpochSecond(current.getTrialEnd());
    boolean cancelling = Boolean.TRUE.equals(current.getCancelAtPeriodEnd()) || current.getCancelAt() != null;
    long periodEnd = 0;
    for (SubscriptionItem item : current.getItems().getData()) if (item.getCurrentPeriodEnd() != null) periodEnd = Math.max(periodEnd, item.getCurrentPeriodEnd());
    Instant end = periodEnd > 0 ? Instant.ofEpochSecond(periodEnd) : null;
    boolean byOwner = current.getMetadata() != null && current.getMetadata().get(META_SET_BY) != null;
    if (currentTier == PlanTier.FREE) {
      return new Plan(mode, customerId, current.getId(), Access.FREE, null, null, null, 1, current.getStatus(), trialEnd, end, cancelling, null, null, false, null, List.of(), null, null, byOwner, null, null);
    }
    SubscriptionItem plan = heldItem(current, view);
    int extra = 0;
    for (SubscriptionItem item : current.getItems().getData()) {
      if (CatalogProducts.kindOf(view, item.getPrice().getProduct()) == PlanKind.EXTRA_CHILD && item.getQuantity() != null) extra += item.getQuantity().intValue();
    }
    String planId = plan.getPrice().getProduct();
    Catalog.Price price = CatalogPrices.priceById(view, plan.getPrice().getId());
    String period = plan.getPrice().getRecurring() == null ? null : plan.getPrice().getRecurring().getInterval();
    int children = CatalogProducts.childrenIncluded(view, planId) + extra;
    // A coupon 100 % off for ever makes Family Max: a founder's, or a code's (the owner's `FREE-…`, a partner's).
    GiftSource gift = null;
    String giftCode = null;
    boolean forever = currentTier == PlanTier.MAX;
    for (Discount discount : current.getDiscountObjects() == null ? List.<Discount>of() : current.getDiscountObjects()) {
      Coupon coupon = discount.getSource() == null ? null : discount.getSource().getCouponObject();
      if (coupon == null || !Plans.fullDiscount(coupon.getPercentOff())) continue;
      gift = FOUNDER_COUPON.equals(coupon.getId()) ? GiftSource.FOUNDER : GiftSource.PROMO;
      giftCode = discount.getPromotionCodeObject() != null ? discount.getPromotionCodeObject().getCode() : null;
      forever |= Plans.freeForever(coupon.getPercentOff(), coupon.getDuration());
    }
    // The owner's 2 months: a gift while their trial lasts. A card added meanwhile makes it a paid Family once Stripe charges.
    Instant giftUntil = null;
    if (gift == null && TRIALING.equals(current.getStatus()) && giftMonths(current)) {
      gift = GiftSource.MONTHS;
      giftUntil = trialEnd;
    }
    // The owner's free months: the plan is the same, its next payment is later.
    Discounted discounted = gift == null ? discountedOf(current, period, trialEnd, end) : null;
    if (giftUntil == null && freeMonths(current)) {
      gift = GiftSource.FREE_MONTHS;
      giftUntil = trialEnd;
    }
    Access access = !GIVING.contains(current.getStatus()) ? Access.FREE
        : forever || gift == GiftSource.MONTHS ? Access.MAX
        : currentTier == PlanTier.BASIC ? Access.BASIC : Access.FAMILY;
    Map<String, String> meta = current.getMetadata() == null ? Map.of() : current.getMetadata();
    return new Plan(mode, customerId, current.getId(), access, planId, period, price == null ? null : CatalogPrices.regionOf(price), children,
        current.getStatus(), trialEnd, end, cancelling, gift, giftCode, meta.containsKey(META_RETENTION),
        cancelling ? Wire.of(AfterCancel.class, meta.get(META_AFTER_CANCEL)) : null, cancelling ? idsOf(meta.get(META_REMOVE_CHILDREN)) : List.of(),
        current.getStartDate() == null ? null : Instant.ofEpochSecond(current.getStartDate()), giftUntil, byOwner,
        discounted, nextOf(current, view));
  }

  /** The lower plan this subscription goes down to: the phase of its schedule still ahead; null — it stays as it is. */
  static NextPlan nextOf(Subscription current, Catalog.View view) {
    SubscriptionSchedule schedule = current.getScheduleObject();
    if (schedule == null || !SCHEDULE_ACTIVE.equals(schedule.getStatus()) || schedule.getCurrentPhase() == null || schedule.getPhases() == null) return null;
    for (SubscriptionSchedule.Phase phase : schedule.getPhases()) {
      if (phase.getStartDate() <= schedule.getCurrentPhase().getStartDate()) continue;
      for (SubscriptionSchedule.Phase.Item item : phase.getItems()) {
        Catalog.Price price = CatalogPrices.priceById(view, item.getPrice());
        PlanTier tier = price == null ? null : CatalogProducts.tierOf(view, price.productId());
        if (tier == null) continue;
        Map<String, String> meta = phase.getMetadata() == null ? Map.of() : phase.getMetadata();
        return new NextPlan(tier, price.productId(), price.interval(), Instant.ofEpochSecond(phase.getStartDate()), idsOf(meta.get(META_MOVED_REMOVE)));
      }
    }
    return null;
  }

  static Discounted discountedOf(Subscription current, String period, Instant trialEnd, Instant periodEnd) {
    for (Discount discount : current.getDiscountObjects() == null ? List.<Discount>of() : current.getDiscountObjects()) {
      Coupon coupon = discount.getSource() == null ? null : discount.getSource().getCouponObject();
      if (coupon == null || Plans.fullDiscount(coupon.getPercentOff())) continue;
      Instant fullFrom = null;
      if (COUPON_ONCE.equals(coupon.getDuration())) {
        // Taken by the next invoice only — at the trial's end, else at the period's —, so full one period later.
        Instant next = TRIALING.equals(current.getStatus()) && trialEnd != null ? trialEnd : periodEnd;
        fullFrom = next == null ? null : onePeriodAfter(next, period);
      } else if (discount.getEnd() != null) {
        fullFrom = Instant.ofEpochSecond(discount.getEnd());
      }
      if (fullFrom == null && !COUPON_FOREVER.equals(coupon.getDuration())) continue;
      return new Discounted(coupon.getPercentOff() == null ? null : coupon.getPercentOff().doubleValue(), coupon.getAmountOff(), coupon.getCurrency(), fullFrom);
    }
    return null;
  }

  private static Instant onePeriodAfter(Instant from, String period) {
    java.time.ZonedDateTime at = from.atZone(java.time.ZoneOffset.UTC);
    return (PERIOD_YEAR.equals(period) ? at.plusYears(1) : at.plusMonths(1)).toInstant();
  }

  /** A subscription the owner gave as «Безкоштовно 2 місяці» (`META_GIFT_MONTHS` in its metadata). */
  public static boolean giftMonths(Subscription subscription) {
    return subscription.getMetadata() != null && subscription.getMetadata().get(META_GIFT_MONTHS) != null;
  }

  /** The owner's free months last now: their trial is on. */
  public static boolean freeMonths(Subscription subscription) {
    return TRIALING.equals(subscription.getStatus()) && subscription.getMetadata() != null && subscription.getMetadata().get(META_FREE_MONTHS) != null;
  }

  /** The ids written in `META_REMOVE_CHILDREN`, comma-separated. */
  public static List<String> idsOf(String text) {
    if (text == null || text.isBlank()) return List.of();
    return java.util.Arrays.stream(text.split(",")).map(String::strip).filter((id) -> !id.isEmpty()).toList();
  }

  /** A subscription in its trial (Stripe's status `trialing`). */
  public static boolean inTrial(Subscription subscription) {
    return TRIALING.equals(subscription.getStatus());
  }

  /**
   * `chosen` with the catalogue at hand. `customerOf` — the Stripe customer this database keeps for an account on the
   * event's side: a subscription of another customer (the sandbox also tells other databases' accounts by the same
   * number) greets no one. A plan moved only when `previous_attributes` names another product: items changed for any
   * other reason (a new period, more children) carry no product and are no new plan.
   */
  public static PlanChosen chosenIn(Subscription subscription, Map<String, Object> previous, boolean created, Catalog.View view, IntFunction<String> customerOf) {
    String status = subscription.getStatus();
    if (!ACTIVE.equals(status) && !TRIALING.equals(status)) return null;
    Integer parentId = subscription.getMetadata() == null ? null : Parse.integer(subscription.getMetadata().get(META_PARENT));
    if (parentId == null) return null;
    String customer = customerOf.apply(parentId);
    if (customer == null || !customer.equals(subscription.getCustomer())) return null;
    SubscriptionItem item = heldItem(subscription, view);
    if (item == null) return null;
    String product = item.getPrice().getProduct();
    boolean begun = created || (previous != null && NOT_BEGUN.contains(String.valueOf(previous.get(STATUS_FIELD))));
    Set<String> before = previous != null && previous.containsKey(ITEMS_FIELD) ? productsIn(previous.get(ITEMS_FIELD)) : Set.of();
    boolean moved = !before.isEmpty() && !before.contains(product);
    if (!begun && !moved) return null;
    Map<Lang, String> names = new java.util.EnumMap<>(Lang.class);
    Map<Lang, List<String>> features = new java.util.EnumMap<>(Lang.class);
    for (Lang lang : Lang.values()) {
      names.put(lang, CatalogProducts.planName(view, product, lang));
      features.put(lang, CatalogProducts.features(view, product, lang));
    }
    Instant trialEnd = TRIALING.equals(status) && subscription.getTrialEnd() != null ? Instant.ofEpochSecond(subscription.getTrialEnd()) : null;
    return new PlanChosen(parentId, CatalogProducts.tierOf(view, product), names, features, trialEnd);
  }

  /** The products of the items Stripe's `previous_attributes` holds. */
  private static Set<String> productsIn(Object items) {
    Set<String> out = new java.util.HashSet<>();
    if (items instanceof Map<?, ?> list && list.get(DATA_FIELD) instanceof List<?> data) {
      for (Object one : data) {
        if (one instanceof Map<?, ?> item && item.get(PRICE_FIELD) instanceof Map<?, ?> price && price.get(PRODUCT_FIELD) != null) out.add(String.valueOf(price.get(PRODUCT_FIELD)));
      }
    }
    return out;
  }

  /** The line of the paid plan in a subscription, or null (a subscription of Basic). */
  public static SubscriptionItem paidItem(Subscription subscription, Catalog.View view) {
    SubscriptionItem item = heldItem(subscription, view);
    return item != null && CatalogProducts.kindOf(view, item.getPrice().getProduct()) == PlanKind.PAID ? item : null;
  }

  /**
   * The line of a plan over the free one, or null. A price of nothing on a paid product is the free plan: the product
   * `pulsar_basic` was the free plan before it became Basic, and a subscription not moved off it yet must not give Basic.
   */
  public static SubscriptionItem heldItem(Subscription subscription, Catalog.View view) {
    if (subscription.getItems() == null) return null;
    for (SubscriptionItem item : subscription.getItems().getData()) {
      if (item.getPrice() == null) continue;
      PlanTier tier = CatalogProducts.tierOf(view, item.getPrice().getProduct());
      if (tier == null || tier == PlanTier.FREE) continue;
      boolean nothing = item.getPrice().getUnitAmount() != null && item.getPrice().getUnitAmount() == 0;
      if (nothing && tier != PlanTier.MAX) continue;
      return item;
    }
    return null;
  }

/** The region of a visitor's country, else the fallback region. */
  public static String regionOf(Catalog.View view, String country) {
    Catalog.Region region = CatalogPrices.regionFor(view.regions(), country);
    if (region == null) region = view.regions().stream().filter(Catalog.Region::fallback).findFirst().orElse(null);
    return region == null ? null : region.id();
  }

  public static Remainder remainderOf(List<Invoice> paid, Instant now) {
    double left = 0;
    String currency = null;
    for (Invoice invoice : paid) {
      currency = invoice.getCurrency();
      if (invoice.getLines() == null) continue;
      double ahead = 0;
      for (InvoiceLineItem line : invoice.getLines().getData()) {
        if (line.getPeriod() == null || line.getAmount() == null) continue;
        long from = line.getPeriod().getStart();
        long to = line.getPeriod().getEnd();
        if (to <= from || to <= now.getEpochSecond()) continue;
        long cost = line.getAmount();
        if (line.getDiscountAmounts() != null) for (InvoiceLineItem.DiscountAmount off : line.getDiscountAmounts()) cost -= off.getAmount() == null ? 0 : off.getAmount();
        if (line.getTaxes() != null) for (InvoiceLineItem.Tax tax : line.getTaxes()) if ("exclusive".equals(tax.getTaxBehavior()) && tax.getAmount() != null) cost += tax.getAmount();
        ahead += cost * Math.min(1, (double) (to - now.getEpochSecond()) / (to - from));
      }
      left += Math.max(0, ahead);
    }
    return new Remainder((long) Math.floor(left), currency);
  }
}
