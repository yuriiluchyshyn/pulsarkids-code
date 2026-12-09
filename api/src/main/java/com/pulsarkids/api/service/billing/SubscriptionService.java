package com.pulsarkids.api.service.billing;

import com.pulsarkids.api.service.marketing.MarketingService;
import com.pulsarkids.api.service.marketing.ShowcaseService;
import com.pulsarkids.api.service.plans.PlansService;
import com.pulsarkids.api.service.schema.SchemaService;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.core.account.Consoles;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.content.GameIndex;
import com.pulsarkids.api.core.perks.PlanPerks;
import com.pulsarkids.api.core.plans.PlanRights;
import com.pulsarkids.api.core.plans.Plans;
import com.pulsarkids.api.core.child.ScreenTime;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.child.ChildRepository;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.model.plans.Access;
import com.pulsarkids.api.model.billing.AfterCancel;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.billing.CancelReason;
import com.pulsarkids.api.model.Defaults;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.billing.GiftSource;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.plans.PlanKind;
import com.pulsarkids.api.model.billing.PlanChosen;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.model.billing.PromoReward;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.HttpError;
import com.stripe.exception.CardException;
import com.stripe.exception.InvalidRequestException;
import com.stripe.exception.StripeException;
import com.stripe.model.Coupon;
import com.stripe.model.Customer;
import com.stripe.model.Discount;
import com.stripe.model.Invoice;
import com.stripe.model.InvoiceLineItem;
import com.stripe.model.PaymentMethod;
import com.stripe.model.PromotionCode;
import com.stripe.model.SetupIntent;
import com.stripe.model.Subscription;
import com.stripe.model.SubscriptionItem;
import com.stripe.model.SubscriptionSchedule;
import com.stripe.model.checkout.Session;
import com.stripe.param.CustomerCreateParams;
import com.stripe.param.CustomerListParams;
import com.stripe.param.CustomerRetrieveParams;
import com.stripe.param.CustomerUpdateParams;
import com.stripe.param.InvoiceCreatePreviewParams;
import com.stripe.param.InvoiceListParams;
import com.stripe.param.InvoicePayParams;
import com.stripe.param.PaymentMethodListParams;
import com.stripe.param.PaymentMethodUpdateParams;
import com.stripe.param.PromotionCodeListParams;
import com.stripe.param.SetupIntentCreateParams;
import com.stripe.model.InvoicePayment;
import com.stripe.param.InvoicePaymentListParams;
import com.stripe.param.RefundCreateParams;
import com.stripe.param.SubscriptionCancelParams;
import com.stripe.param.SubscriptionCreateParams;
import com.stripe.param.SubscriptionListParams;
import com.stripe.param.SubscriptionRetrieveParams;
import com.stripe.param.SubscriptionScheduleCreateParams;
import com.stripe.param.SubscriptionScheduleUpdateParams;
import com.stripe.param.SubscriptionUpdateParams;
import com.stripe.param.checkout.SessionCreateParams;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The plan of each account — and it is Stripe's alone. The only thing the database holds is the account's Stripe customer on each
 * side (`wk_parents.stripe_customer_test|live`); everything else is read from Stripe:
 *
 * - **Basic** is a subscription of the free plan's price of 0 (`Catalog.freePrice`) — «chose Basic» is in Stripe;
 * - **Family** is a subscription of the paid plan (Checkout, trial, start discount — as before);
 * - **a gift** is a Family subscription with a coupon 100 % off: a code of the owner's (`FREE_100_FOREVER`, a partner's
 *   code) or a founder's (`FOUNDER_100_FOREVER`, given once to an account made before paying was first switched on, on
 *   its first visit after — `plan`);
 * - **a code** is a promotion code of Stripe, used as many times as Stripe counts (`times_redeemed`, `max_redemptions`);
 * - the code a family came with (`?offer=`, `?promo=`) is the customer's metadata (`signup_offer`, `signup_promo`).
 *
 * What a customer has is read from Stripe and kept in memory for a minute (`Plan`); Stripe's webhooks drop what was
 * kept for their customer. Stripe does the money: trials, invoices, retries, prorations.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SubscriptionService implements PlanPerks {
  static final String META_PARENT = "parent_id";
  /** The code of the link the parent came by (`?offer=`), and the partner's code (`?promo=`) — on the Stripe customer. */
  public static final String META_SIGNUP_OFFER = "signup_offer";
  public static final String META_SIGNUP_PROMO = "signup_promo";
  /** A promotion code that gives more days of trial than the plan's: its metadata. */
  private static final String META_TRIAL_DAYS = "trial_days";
  /** On a subscription: the discount to stay it was given (`retention_coupon_<period>`) — offered once per subscription. */
  private static final String META_RETENTION = "retention_coupon";
  /**
   * On a plan set to end: what comes after it (`AfterCancel`). Always the free plan now; `none` is on subscriptions set
   * to end before there were four plans.
   */
  static final String META_AFTER_CANCEL = "after_cancel";
  /** On a Family set to end on its way to Basic: the ids of the children Basic has no room for, deleted when it ends. */
  static final String META_REMOVE_CHILDREN = "remove_children";
  /**
   * On the phase of a schedule that begins when a family goes down to a lower plan (`moveDown`), so on the subscription
   * from that day on: which plan it is, and the ids of the children deleted then.
   */
  static final String META_MOVED = "moved_plan";
  static final String META_MOVED_REMOVE = "moved_remove_children";
  /** What Stripe keeps of what a family wrote when cancelling. */
  private static final int COMMENT_MAX = 500;
  /** The coupon of the founders: Family for nothing, for ever. */
  public static final String FOUNDER_COUPON = "FOUNDER_100_FOREVER";
  /** Stripe's statuses under which a subscription gives Family: in trial, paid, or a payment being retried. */
  private static final Set<String> GIVING = Set.of("trialing", "active", "past_due");
  /** A renewal that was not paid: the subscription waits for its invoice. */
  private static final Set<String> OVERDUE = Set.of("past_due", "unpaid");
  private static final String OPEN = "open";
  private static final String TRIALING = "trialing";
  /** Stripe's durations of a coupon: the next invoice only, or every invoice for ever. */
  private static final String COUPON_ONCE = "once";
  private static final String COUPON_FOREVER = "forever";
  private static final String PERIOD_YEAR = "year";
  /** Stripe's status of a subscription whose trial ended with no card, set to pause then (the owner's 2 months). */
  static final String PAUSED = "paused";
  /** On the owner's «Безкоштовно 2 місяці»: how many months were given. */
  static final String META_GIFT_MONTHS = "gift_months";
  /**
   * The owner's free months of the plan the family has (`giveMonths`): how many, and until when what the family itself
   * paid for (or its own trial) lasted — ISO. They hold while the subscription is in the trial the gift made of them.
   */
  static final String META_FREE_MONTHS = "gift_free_months";
  static final String META_FREE_FROM = "gift_free_from";
  /** A subscription that charges no more, or never began. */
  private static final Set<String> ENDED = Set.of("canceled", "incomplete_expired", "incomplete");
  private static final String EXPAND_LIST_PROMO_COUPON = "data.promotion.coupon";
  private static final String EXPAND_DISCOUNT_COUPON = "data.discounts.source.coupon";
  private static final String EXPAND_DISCOUNT_CODE = "data.discounts.promotion_code";
  private static final String EXPAND_ONE_DISCOUNT_COUPON = "discounts.source.coupon";
  private static final String EXPAND_SCHEDULE = "data.schedule";
  private static final String SCHEDULE_ACTIVE = "active";
  private static final String SCHEDULE_NOT_STARTED = "not_started";
  private static final String INTEGRATION = "pulsar_family_";
  private static final String EXPAND_LATEST_INVOICE = "latest_invoice";
  /** How long the moment a quote was worked out at may be used for the charge. */
  private static final long PRORATION_DATE_TTL_SECONDS = 30 * 60;
  /** How long what Stripe said of a customer is trusted (a webhook drops it sooner). */
  private static final long PLAN_TTL_MS = 60_000;
  /** How long the admin's list of every customer and subscription is trusted. */
  private static final long DIRECTORY_TTL_MS = 60_000;
  /** How many subscriptions of one customer are read — a family has one or two, a few ended ones at most. */
  private static final long SUBSCRIPTIONS_READ = 20;
  private static final long PAGE = 100;

  private final ParentRepository parents;
  private final ChildRepository childProfiles;
  private final BillingService billing;
  private final MarketingService marketing;
  private final SchemaService schema;
  private final TransactionTemplate tx;
  private final ShowcaseService showcase;
  private final PlansService planRights;

  // ---------------------------------------------------------------------------
  // What an account has — read from Stripe
  // ---------------------------------------------------------------------------

  /**
   * What a customer has in Stripe now: its current subscription (Basic or Family; null — none), and what it gives.
   * `children` — the places of Family (the included and the paid-for ones); `gift` — why Family costs nothing
   * (a coupon 100 % off), with the code it came with.
   */
  /**
   * …`afterCancel` — a Family set to end with its period: what comes after it (`AfterCancel`; null — not set to end,
   * or set to end before 2026-11-26), and `childrenToRemove` — the ids of the children deleted when it ends (down to Basic).
   */
  public record Plan(BillingMode mode, String customerId, String subscriptionId, Access access, String planId, String period, String region,
      Integer children, String status, Instant trialEnd, Instant periodEnd, boolean cancelAtPeriodEnd, GiftSource gift, String giftCode,
      boolean retentionTaken, AfterCancel afterCancel, List<String> childrenToRemove, Instant startedAt, Instant giftUntil, boolean byOwner,
      Discounted discount, NextPlan next) {
    static Plan none(BillingMode mode, String customerId, boolean hadOne) {
      return new Plan(mode, customerId, null, hadOne ? Access.FREE : Access.NONE, null, null, null, null, null, null, null, false, null, null, false, null, List.of(), null, null, false, null, null);
    }
    /** A plan over the free one: Basic, Family or Max. */
    boolean held() {
      return access == Access.BASIC || access == Access.FAMILY || access == Access.MAX;
    }

    /** A plan the family pays for (in trial too). */
    boolean paying() {
      return access == Access.BASIC || access == Access.FAMILY;
    }
  }

  /** The lower plan a family goes down to when its paid period (or its trial) ends, and the children deleted that day. */
  public record NextPlan(PlanTier tier, String planId, String period, Instant at, List<String> childrenToRemove) {}

  private record Kept(Plan plan, long at) {}

  private final Map<String, Kept> plans = new ConcurrentHashMap<>();
  /** The next payments of each customer's Family, read with its plan and dropped with it. */
  private final Map<String, PaymentSchedule.Payments> payments = new ConcurrentHashMap<>();

  private static String key(BillingMode mode, String customerId) {
    return mode.wire() + ":" + customerId;
  }

  /** What was kept of a customer is dropped: Stripe told that something changed, or a change was just made here. */
  public void forget(String customerId) {
    if (customerId == null) return;
    for (BillingMode mode : BillingMode.values()) {
      plans.remove(key(mode, customerId));
      payments.remove(key(mode, customerId));
    }
    directories.clear();
  }

  /** The account's customer on a side of Stripe, or null. */
  public String customerOf(int parentId, BillingMode mode) {
    schema.ensure();
    return tx.execute((status) -> parents.findById(parentId).map((p) -> customerOf(p, mode)).orElse(null));
  }

  private static String customerOf(Parent parent, BillingMode mode) {
    return mode == BillingMode.LIVE ? parent.getStripeCustomerLive() : parent.getStripeCustomerTest();
  }

  private void keepCustomer(int parentId, BillingMode mode, String customerId) {
    tx.executeWithoutResult((status) -> parents.findById(parentId).ifPresent((parent) -> {
      if (mode == BillingMode.LIVE) parent.setStripeCustomerLive(customerId);
      else parent.setStripeCustomerTest(customerId);
      parents.save(parent);
    }));
  }

  /**
   * What the account has on the side the families pay through now. A founder — made before paying was first switched
   * on — who has no Family there yet is given it now, once (`grantFounder`): on their first visit after the switch, on
   * the side the owner chose.
   */
  public Plan plan(int parentId) throws StripeException {
    Plan plan = read(parentId);
    if (!plan.held() && !plan.byOwner() && marketing.paidModeOn() && founder(parentId) && foundersTried.add(billing.mode().wire() + ":" + parentId) && grantFounder(parentId)) {
      plan = read(parentId);
    }
    if (plan.access() == Access.NONE && marketing.paidModeOn() && freeTried.add(billing.mode().wire() + ":" + parentId) && beginFree(parentId)) plan = read(parentId);
    return plan;
  }

  /** The founders already tried on a side, so a failure is not tried on every request (a restart tries again). */
  private final Set<String> foundersTried = ConcurrentHashMap.newKeySet();

  /** The accounts already given the free plan on a side: one try per run. */
  private final Set<String> freeTried = ConcurrentHashMap.newKeySet();

  /** Everyone is on the free plan from the first visit: a subscription of its price of nothing. False — Stripe refused; nothing chosen has the same rights. */
  private boolean beginFree(int parentId) {
    Parent parent = tx.execute((status) -> parents.findById(parentId).orElse(null));
    if (parent == null || !billing.configured()) return false;
    Lang lang = Wire.of(Lang.class, parent.getLang());
    try {
      return makeZero(parentId, parent.getEmail(), parent.getCountry(), lang == null ? Lang.FALLBACK : lang, PlanTier.FREE, Map.of()) != null;
    } catch (StripeException err) {
      log.error("[billing] the free plan not begun for account {}: {}", parentId, err.getMessage());
      return false;
    }
  }

  /** A subscription of a plan's price of nothing (the free plan, Max); null — Stripe has no such price. */
  private Subscription makeZero(int parentId, String email, String country, Lang lang, PlanTier tier, Map<String, String> meta) throws StripeException {
    BillingMode mode = billing.mode();
    Catalog.View view = billing.catalog(mode);
    Catalog.Price zero = Catalog.zeroPrice(view, tier, regionOf(view, country));
    if (zero == null) {
      log.error("[billing] the {} plan has no price of nothing in Stripe ({}): run scripts/stripe-setup.mjs", tier.wire(), mode.wire());
      return null;
    }
    String customer = ensureCustomer(parentId, email, lang, mode);
    Subscription made = billing.client(mode).v1().subscriptions().create(SubscriptionCreateParams.builder()
        .setCustomer(customer)
        .addItem(SubscriptionCreateParams.Item.builder().setPrice(zero.id()).setQuantity(1L).build())
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .putMetadata(BillingService.META_LANG, lang.wire())
        .putAllMetadata(meta)
        .build());
    forget(customer);
    return made;
  }

  /** Made before paying was first switched on (`MarketingService.paidSince`). */
  private boolean founder(int parentId) {
    Instant since = marketing.paidSince();
    if (since == null) return false;
    return Boolean.TRUE.equals(tx.execute((status) -> parents.findById(parentId).map((p) -> p.getCreatedAt() != null && p.getCreatedAt().isBefore(since)).orElse(false)));
  }

  private Plan read(int parentId) throws StripeException {
    BillingMode mode = billing.mode();
    String customer = customerOf(parentId, mode);
    if (customer == null) return Plan.none(mode, null, false);
    Kept kept = plans.get(key(mode, customer));
    if (kept != null && System.currentTimeMillis() - kept.at() < PLAN_TTL_MS) return kept.plan();
    Plan read = read(mode, customer);
    plans.put(key(mode, customer), new Kept(read, System.currentTimeMillis()));
    return read;
  }

  /** The last thing Stripe said of the account, however old — for when Stripe cannot be asked. */
  private Plan lastKnown(int parentId) {
    BillingMode mode = billing.mode();
    String customer = customerOf(parentId, mode);
    Kept kept = customer == null ? null : plans.get(key(mode, customer));
    return kept == null ? null : kept.plan();
  }

  private Plan read(BillingMode mode, String customerId) throws StripeException {
    List<Subscription> subscriptions = billing.client(mode).v1().subscriptions().list(SubscriptionListParams.builder()
        .setCustomer(customerId)
        .setStatus(SubscriptionListParams.Status.ALL)
        .setLimit(SUBSCRIPTIONS_READ)
        .addExpand(EXPAND_DISCOUNT_COUPON)
        .addExpand(EXPAND_DISCOUNT_CODE)
        .addExpand(EXPAND_SCHEDULE)
        .build()).getData();
    Plan plan = planOf(mode, customerId, subscriptions, billing.catalog(mode));
    PaymentSchedule.Payments next = paymentsOf(mode, plan, subscriptions);
    if (next == null) payments.remove(key(mode, customerId));
    else payments.put(key(mode, customerId), next);
    return plan;
  }

  /**
   * What a paid Family will charge next and after that — Stripe's preview of its next invoice (trial, free weeks a
   * code gave, every discount counted) and the price after it. Null for a gift, a plan set to end or one not paid; a
   * preview Stripe refuses leaves the plan without it rather than failing.
   */
  private PaymentSchedule.Payments paymentsOf(BillingMode mode, Plan plan, List<Subscription> subscriptions) {
    if (!plan.paying() || plan.cancelAtPeriodEnd() || plan.next() != null || plan.subscriptionId() == null) return null;
    if (!TRIALING.equals(plan.status()) && !ACTIVE.equals(plan.status())) return null;
    Instant next = TRIALING.equals(plan.status()) && plan.trialEnd() != null ? plan.trialEnd() : plan.periodEnd();
    if (next == null) return null;
    Subscription current = subscriptions.stream().filter((s) -> plan.subscriptionId().equals(s.getId())).findFirst().orElse(null);
    if (current == null) return null;
    try {
      Invoice preview = billing.client(mode).v1().invoices().createPreview(InvoiceCreatePreviewParams.builder()
          .setCustomer(plan.customerId())
          .setSubscription(plan.subscriptionId())
          .build());
      long discounted = 0;
      if (preview.getTotalDiscountAmounts() != null) for (Invoice.TotalDiscountAmount off : preview.getTotalDiscountAmounts()) discounted += off.getAmount() == null ? 0 : off.getAmount();
      List<Discount> discounts = new ArrayList<>();
      for (Discount discount : current.getDiscountObjects() == null ? List.<Discount>of() : current.getDiscountObjects()) {
        Coupon coupon = discount.getSource() == null ? null : discount.getSource().getCouponObject();
        if (coupon != null && !Plans.fullDiscount(coupon.getPercentOff())) discounts.add(discount);
      }
      return PaymentSchedule.of(next, plan.period(), preview.getSubtotal() == null ? 0 : preview.getSubtotal(), discounted,
          preview.getTotal() == null ? 0 : preview.getTotal(), preview.getCurrency(), discounts);
    } catch (StripeException err) {
      log.warn("[billing] next payments of {} not previewed: {}", plan.subscriptionId(), err.getMessage());
      return null;
    }
  }

  /**
   * A customer's plan from its subscriptions: the current one (not ended) — Family before Basic —, and what it gives.
   * With none current, a customer that had one has Basic (a Family that ended falls back to it; progress stays), and
   * one that never had any has chosen nothing yet.
   */
  static Plan planOf(BillingMode mode, String customerId, List<Subscription> subscriptions, Catalog.View view) {
    Subscription current = null;
    PlanTier currentTier = PlanTier.FREE;
    for (Subscription subscription : subscriptions) {
      if (ENDED.contains(subscription.getStatus())) continue;
      // The owner's 2 months, given before they were taken away, paused at their end: the free plan.
      if (PAUSED.equals(subscription.getStatus()) && giftMonths(subscription)) continue;
      SubscriptionItem held = heldItem(subscription, view);
      PlanTier tier = held == null ? PlanTier.FREE : Catalog.tierOf(view, held.getPrice().getProduct());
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
      if (Catalog.kindOf(view, item.getPrice().getProduct()) == PlanKind.EXTRA_CHILD && item.getQuantity() != null) extra += item.getQuantity().intValue();
    }
    String planId = plan.getPrice().getProduct();
    Catalog.Price price = Catalog.priceById(view, plan.getPrice().getId());
    String period = plan.getPrice().getRecurring() == null ? null : plan.getPrice().getRecurring().getInterval();
    int children = Catalog.childrenIncluded(view, planId) + extra;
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
    return new Plan(mode, customerId, current.getId(), access, planId, period, price == null ? null : Catalog.regionOf(price), children,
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
        Catalog.Price price = Catalog.priceById(view, item.getPrice());
        PlanTier tier = price == null ? null : Catalog.tierOf(view, price.productId());
        if (tier == null) continue;
        Map<String, String> meta = phase.getMetadata() == null ? Map.of() : phase.getMetadata();
        return new NextPlan(tier, price.productId(), price.interval(), Instant.ofEpochSecond(phase.getStartDate()), idsOf(meta.get(META_MOVED_REMOVE)));
      }
    }
    return null;
  }

  /**
   * A discount on a paid Family that is not a gift (Black Friday's first month, the year's start discount, the one taken
   * to stay): how much, and from which day the plan costs its full price again (null — the discount lasts for ever).
   * The parent sees «now … , from <day> …» instead of a price that will not be charged.
   */
  public record Discounted(Double percentOff, Long amountOff, String currency, Instant fullFrom) {}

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
  static boolean giftMonths(Subscription subscription) {
    return subscription.getMetadata() != null && subscription.getMetadata().get(META_GIFT_MONTHS) != null;
  }

  /** The owner's free months last now: their trial is on. */
  static boolean freeMonths(Subscription subscription) {
    return TRIALING.equals(subscription.getStatus()) && subscription.getMetadata() != null && subscription.getMetadata().get(META_FREE_MONTHS) != null;
  }

  /** The ids written in `META_REMOVE_CHILDREN`, comma-separated. */
  static List<String> idsOf(String text) {
    if (text == null || text.isBlank()) return List.of();
    return java.util.Arrays.stream(text.split(",")).map(String::strip).filter((id) -> !id.isEmpty()).toList();
  }

  /** What a Family that has just ended leaves to be done on our side: whose children go, and which of them (all — `NONE`). */
  public record Ended(int parentId, AfterCancel then, List<String> childrenToRemove) {}

  /**
   * A subscription that ended after being set to end with its period (2026-11-26): what it was set to leave behind,
   * read from its metadata — or null (one that ended otherwise: unpaid, by the owner, set to end before that day).
   * Only when its customer is the very customer this database keeps for that account on that side of Stripe: the
   * sandbox sends its events to dev as well, and an account's number alone names another family there.
   */
  public Ended endedBy(Subscription subscription) {
    if (subscription == null || !"canceled".equals(subscription.getStatus()) || subscription.getMetadata() == null) return null;
    Map<String, String> meta = subscription.getMetadata();
    AfterCancel then = Wire.of(AfterCancel.class, meta.get(META_AFTER_CANCEL));
    Integer parent = whole(meta.get(META_PARENT));
    if (then == null || parent == null) return null;
    BillingMode mode = Boolean.TRUE.equals(subscription.getLivemode()) ? BillingMode.LIVE : BillingMode.TEST;
    String customer = customerOf(parent, mode);
    if (customer == null || !customer.equals(subscription.getCustomer())) {
      log.warn("[billing] subscription {} ended for account {}, whose customer here is not {}: nothing deleted", subscription.getId(), parent, subscription.getCustomer());
      return null;
    }
    return new Ended(parent, then, idsOf(meta.get(META_REMOVE_CHILDREN)));
  }

  /**
   * A subscription that has just gone down to the lower plan chosen for it (`moveDown`): the children to delete now —
   * never more than the plan has no room for, should the family have changed meanwhile —, or null. Its schedule has done
   * its work and lets the subscription go, so this is read once.
   */
  public Ended movedBy(Subscription subscription) throws StripeException {
    if (subscription == null || subscription.getSchedule() == null || subscription.getMetadata() == null) return null;
    PlanTier moved = Wire.of(PlanTier.class, subscription.getMetadata().get(META_MOVED));
    Integer parent = whole(subscription.getMetadata().get(META_PARENT));
    if (moved == null || parent == null) return null;
    BillingMode mode = Boolean.TRUE.equals(subscription.getLivemode()) ? BillingMode.LIVE : BillingMode.TEST;
    String customer = customerOf(parent, mode);
    if (customer == null || !customer.equals(subscription.getCustomer())) {
      log.warn("[billing] subscription {} moved for account {}, whose customer here is not {}: nothing deleted", subscription.getId(), parent, subscription.getCustomer());
      return null;
    }
    SubscriptionItem held = heldItem(subscription, billing.catalog(mode));
    if (held == null || Catalog.tierOf(billing.catalog(mode), held.getPrice().getProduct()) != moved) return null;
    long over = 0;
    if (!planRights.of(moved).unlimitedChildren()) {
      over = tx.execute((status) -> childProfiles.countByParentId(parent)) - Catalog.childrenIncluded(billing.catalog(mode), held.getPrice().getProduct());
    }
    List<String> own = idsOf(subscription.getMetadata().get(META_MOVED_REMOVE)).stream()
        .filter((id) -> Boolean.TRUE.equals(tx.execute((status) -> childProfiles.existsByIdAndParentId(id, parent)))).toList();
    return new Ended(parent, AfterCancel.FREE, own.subList(0, (int) Math.min(own.size(), Math.max(0, over))));
  }

  /** The schedule of a subscription that moved has nothing more to do: the subscription goes on by itself. */
  public void settled(Subscription subscription) throws StripeException {
    release(Boolean.TRUE.equals(subscription.getLivemode()) ? BillingMode.LIVE : BillingMode.TEST, subscription.getSchedule());
    forget(subscription.getCustomer());
  }

  /** A subscription in its trial (Stripe's status `trialing`). */
  public static boolean inTrial(Subscription subscription) {
    return TRIALING.equals(subscription.getStatus());
  }

  /** A Family a family pays for, as the funnel's server events count it: whose, which period, why it ended (if it did). */
  public record PaidFamily(int parentId, String period, String reason) {}

  /**
   * A live Family the family pays for — not Basic, not a gift (a coupon 100 % off: a founder's or a code's; the owner's
   * months) — or null. Read for the funnel's events from Stripe's webhook (`trial_started`, `subscription_cancelled`);
   * the webhook's copy carries no coupons, so Stripe is asked for them.
   */
  public PaidFamily paidFamily(Subscription event) throws StripeException {
    if (event == null || !Boolean.TRUE.equals(event.getLivemode()) || event.getMetadata() == null || giftMonths(event)) return null;
    Integer parent = whole(event.getMetadata().get(META_PARENT));
    if (parent == null) return null;
    SubscriptionItem item = paidItem(event, billing.catalog(BillingMode.LIVE));
    if (item == null) return null;
    Subscription full = billing.client(BillingMode.LIVE).v1().subscriptions().retrieve(event.getId(),
        SubscriptionRetrieveParams.builder().addExpand(EXPAND_ONE_DISCOUNT_COUPON).build());
    for (Discount discount : full.getDiscountObjects() == null ? List.<Discount>of() : full.getDiscountObjects()) {
      Coupon coupon = discount.getSource() == null ? null : discount.getSource().getCouponObject();
      if (coupon != null && Plans.fullDiscount(coupon.getPercentOff())) return null;
    }
    String period = item.getPrice().getRecurring() == null ? null : item.getPrice().getRecurring().getInterval();
    Subscription.CancellationDetails why = event.getCancellationDetails();
    String reason = why == null ? null : why.getFeedback() != null ? why.getFeedback() : why.getReason();
    return new PaidFamily(parent, period, reason);
  }

  /** The fields of Stripe's `previous_attributes` a plan's beginning or change shows in. */
  private static final String STATUS_FIELD = "status";
  private static final String ITEMS_FIELD = "items";
  private static final String DATA_FIELD = "data";
  private static final String PRICE_FIELD = "price";
  private static final String PRODUCT_FIELD = "product";
  /** A subscription in these was not begun yet: its first payment had not gone through. */
  private static final Set<String> NOT_BEGUN = Set.of("incomplete", "incomplete_expired");

  /**
   * The plan a subscription has just begun or moved to (`PlanChosen`), or null: it is active or in its trial, and it
   * was made now (`created`), its first payment went through (`status` was incomplete), or its plan is another one
   * (`items` with another plan's product — more children on the same plan are no new plan). `previous` — Stripe's
   * `previous_attributes` of the event.
   */
  public PlanChosen chosen(Subscription subscription, Map<String, Object> previous, boolean created) throws StripeException {
    String status = subscription.getStatus();
    if (!ACTIVE.equals(status) && !TRIALING.equals(status)) return null;
    return chosenIn(subscription, previous, created, billing.catalog(BillingMode.ofLivemode(subscription.getLivemode())));
  }

  /** `chosen` with the catalogue at hand. */
  public static PlanChosen chosenIn(Subscription subscription, Map<String, Object> previous, boolean created, Catalog.View view) {
    String status = subscription.getStatus();
    if (!ACTIVE.equals(status) && !TRIALING.equals(status)) return null;
    Integer parentId = subscription.getMetadata() == null ? null : whole(subscription.getMetadata().get(META_PARENT));
    if (parentId == null) return null;
    SubscriptionItem item = heldItem(subscription, view);
    if (item == null) return null;
    String product = item.getPrice().getProduct();
    boolean begun = created || (previous != null && NOT_BEGUN.contains(String.valueOf(previous.get(STATUS_FIELD))));
    boolean moved = previous != null && previous.containsKey(ITEMS_FIELD) && !productsIn(previous.get(ITEMS_FIELD)).contains(product);
    if (!begun && !moved) return null;
    Map<Lang, String> names = new java.util.EnumMap<>(Lang.class);
    Map<Lang, List<String>> features = new java.util.EnumMap<>(Lang.class);
    for (Lang lang : Lang.values()) {
      names.put(lang, Catalog.planName(view, product, lang));
      features.put(lang, Catalog.features(view, product, lang));
    }
    Instant trialEnd = TRIALING.equals(status) && subscription.getTrialEnd() != null ? Instant.ofEpochSecond(subscription.getTrialEnd()) : null;
    return new PlanChosen(parentId, Catalog.tierOf(view, product), names, features, trialEnd);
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
  private static SubscriptionItem paidItem(Subscription subscription, Catalog.View view) {
    SubscriptionItem item = heldItem(subscription, view);
    return item != null && Catalog.kindOf(view, item.getPrice().getProduct()) == PlanKind.PAID ? item : null;
  }

  /**
   * The line of a plan over the free one, or null. A price of nothing on a paid product is the free plan: the product
   * `pulsar_basic` was the free plan before it became Basic, and a subscription not moved off it yet must not give Basic.
   */
  private static SubscriptionItem heldItem(Subscription subscription, Catalog.View view) {
    if (subscription.getItems() == null) return null;
    for (SubscriptionItem item : subscription.getItems().getData()) {
      if (item.getPrice() == null) continue;
      PlanTier tier = Catalog.tierOf(view, item.getPrice().getProduct());
      if (tier == null || tier == PlanTier.FREE) continue;
      boolean nothing = item.getPrice().getUnitAmount() != null && item.getPrice().getUnitAmount() == 0;
      if (nothing && tier != PlanTier.MAX) continue;
      return item;
    }
    return null;
  }

  /** The account's plan, or 502 `billing_unreachable` when Stripe cannot be asked. */
  private Plan planOrFail(int parentId) {
    try {
      return plan(parentId);
    } catch (StripeException err) {
      log.error("[billing] plan of account {} not read: {}", parentId, err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  /**
   * Which showcase an account sees (`ShowcaseAudience`): no plan or Basic — newcomers; any paid plan, a gift too —
   * members. Stripe out of reach: newcomers, the everyday offers of a new subscription.
   */
  public com.pulsarkids.api.model.marketing.ShowcaseAudience audienceOf(int parentId) {
    try {
      return com.pulsarkids.api.model.marketing.ShowcaseAudience.of(plan(parentId).access());
    } catch (StripeException | RuntimeException err) {
      log.warn("[billing] audience of account {} not read: {}", parentId, err.getMessage());
      return com.pulsarkids.api.model.marketing.ShowcaseAudience.NEWCOMERS;
    }
  }

  /** The plan's Family subscription, or 409 `no_subscription`. */
  private Plan familyOrFail(int parentId) {
    Plan plan = planOrFail(parentId);
    if (!plan.held() || plan.subscriptionId() == null) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    return plan;
  }

  // ---------------------------------------------------------------------------
  // What the plan lets an account do
  // ---------------------------------------------------------------------------

  /**
   * What an account's plan lets it do. No plan chosen and Basic are the same: one child, no family goals of the
   * parents' own, no setting of the screen time (the plan's `dailyMinutes` a day, with the default session and break),
   * no weekly letter. Family — and a gift of it — sets goals and screen time and has as many children as its places;
   * with the paid mode off nothing is limited.
   *
   * @param children   child profiles allowed; null — any number
   * @param goals      the parents may set goals for the path
   * @param screenTime the parents may set the screen time (and top the tank up)
   * @param dailyMinutes the day's play when they may not
   * @param progress   the parents are shown the children's progress — the weekly letter (Family only)
   * @param demoFullGamesUntil a demo not yet confirmed, in its first week: until when it plays by Basic's rights; else null
   */
  public record Allowance(Integer children, boolean goals, boolean screenTime, int dailyMinutes, boolean progress, PlanRights rights, Instant demoFullGamesUntil) {
    static final Allowance UNLIMITED = new Allowance(null, true, true, 0, true, null, null);

    /** Every theme, and moving a game's starting step (no rights — nothing is limited). */
    public boolean themes() {
      return rights == null || rights.customThemes();
    }

    public boolean startLevel() {
      return rights == null || rights.startLevel();
    }

    public boolean open(String gameId) {
      return rights == null || gameId == null || rights.open(gameId);
    }

    /** The limits a child plays by: the parents' own, or — where they may not set them — the plan's. */
    public ScreenTime.Limits limits(ScreenTime.Limits own) {
      return screenTime ? own : new ScreenTime.Limits(Math.min(Defaults.SESSION_MINUTES, dailyMinutes), Defaults.COOLDOWN_MINUTES, dailyMinutes);
    }
  }

  public Allowance allowanceOf(int parentId) {
    if (!marketing.paidModeOn() || !billing.configured()) return Allowance.UNLIMITED;
    Plan plan;
    try {
      plan = plan(parentId);
    } catch (StripeException err) {
      // Stripe out of reach: what it said last, or no limits rather than a family held back by an outage.
      log.error("[billing] plan of account {} not read: {}", parentId, err.getMessage());
      plan = lastKnown(parentId);
      if (plan == null) return Allowance.UNLIMITED;
    }
    PlanTier tier = plan.access().tier();
    // A demo's first week (the reverse trial): Basic's rights — every game — on no subscription, then the free plan's.
    Instant demoUntil = tier == PlanTier.FREE ? demoFullGamesUntil(parentId) : null;
    PlanRights rights = planRights.of(demoUntil != null ? PlanTier.BASIC : tier);
    Integer children = rights.unlimitedChildren() ? null : plan.held() && plan.children() != null ? plan.children() : Integer.valueOf(rights.childrenIncluded());
    int minutes = rights.timeControl() ? 0 : rights.dailyMinutes() == null ? Defaults.FREE_DAILY_MINUTES : rights.dailyMinutes();
    return new Allowance(children, rights.familyGoals(), rights.timeControl(), minutes, rights.progress(), rights, demoUntil);
  }

  /**
   * Until when a demo not yet confirmed has every game: `Defaults.DEMO_FULL_GAMES_DAYS` from its start; null — the
   * account is confirmed, the week is over, or there is no such account. Confirming the address does not carry the week on.
   */
  private Instant demoFullGamesUntil(int parentId) {
    Parent parent = tx.execute((status) -> parents.findById(parentId).orElse(null));
    return demoFullGamesUntil(parent, Instant.now());
  }

  /** The same for an account already read; `now` — the moment asked of. */
  public static Instant demoFullGamesUntil(Parent parent, Instant now) {
    Instant until = demoWeekEnd(parent);
    return until != null && now.isBefore(until) ? until : null;
  }

  /** When a demo not yet confirmed has (or had) its every-game week end, past or not; null — confirmed or unknown. */
  public static Instant demoWeekEnd(Parent parent) {
    if (parent == null || parent.isConfirmed() || parent.getCreatedAt() == null) return null;
    return parent.getCreatedAt().plus(Duration.ofDays(Defaults.DEMO_FULL_GAMES_DAYS));
  }

  /** What the account's state tells the game of a demo's first week: the moment it ends, or null (paid mode off — nothing is limited). */
  public Instant demoFullGamesUntilOf(Parent parent) {
    if (!marketing.paidModeOn() || !billing.configured()) return null;
    return demoFullGamesUntil(parent, Instant.now());
  }

  @Override
  public boolean progress(int parentId) {
    return allowanceOf(parentId).progress();
  }

  @Override
  public boolean open(int parentId, String gameId) {
    return allowanceOf(parentId).open(gameId);
  }

  /** How many child profiles the account may have, or null for no limit. */
  public Integer childLimit(int parentId) {
    return allowanceOf(parentId).children();
  }

  /**
   * Whether there are more child profiles than the plan has room for — after a switch to Basic, a subscription that
   * ended, a change the owner made in Stripe. Then the children's accounts are paused until the parents add places
   * or remove the children that do not fit.
   */
  public boolean overLimit(int parentId) {
    Integer limit = allowanceOf(parentId).children();
    return limit != null && tx.execute((status) -> childProfiles.countByParentId(parentId)) > limit;
  }

  /**
   * What the clients are told of the plan's room, next to the save: how many children it has room for (null — any),
   * how many there are, whether the children are paused for it, and whether the child's time runs whenever the
   * child's account is open (Basic) and not only while the child plays (Family).
   */
  public Map<String, Object> limitsOf(int parentId) {
    Allowance allowance = allowanceOf(parentId);
    long profiles = tx.execute((status) -> childProfiles.countByParentId(parentId));
    return Json.map(
        Fields.CHILDREN, allowance.children(),
        Fields.PROFILES, profiles,
        Fields.BLOCKED, allowance.children() != null && profiles > allowance.children(),
        Fields.OPEN_CLOCK, !allowance.screenTime(),
        // What the plan opens (null — nothing is limited) and the games closed in it.
        Fields.RIGHTS, allowance.rights() == null ? null : allowance.rights().view(),
        Fields.CLOSED_GAMES, allowance.rights() == null ? List.of() : GameIndex.ids().stream().filter((id) -> !allowance.open(id)).toList(),
        // Said to the parents under a closed game.
        Fields.PLAN_NAME, allowance.rights() == null ? null : planNames(allowance.rights().tier()));
  }

  /**
   * What the parent's game and cabinet are told: whether the paid mode is on, what the account has, whether it must
   * choose a plan now, its Family subscription, and a gift (why Family costs nothing).
   */
  public Map<String, Object> stateOf(int parentId) {
    // The paid mode off: nothing of paying exists for the clients — no plan, no gift, nothing to choose.
    if (!marketing.paidModeOn() || !billing.configured()) return Json.map(Fields.PAID_MODE, false, Fields.ACCESS, Access.NONE.wire(), Fields.MUST_CHOOSE, false, Fields.PLAN, null, Fields.GIFT, null);
    Plan plan = planOrFail(parentId);
    PaymentSchedule.Payments next = plan.customerId() == null ? null : payments.get(key(plan.mode(), plan.customerId()));
    return Json.map(
        Fields.PAID_MODE, true,
        // Stripe.js's key of the side the owner chose — the page loads it ahead of a payment.
        Fields.PUBLISHABLE_KEY, billing.publishableKey(),
        Fields.ACCESS, plan.access().wire(),
        // Nothing to choose: whoever has no plan is on the free one.
        Fields.MUST_CHOOSE, false,
        Fields.TIER, plan.access().tier().wire(),
        Fields.NAME, planNames(plan.access().tier()),
        Fields.ALLOWANCE, limitsOf(parentId),
        Fields.PLAN, !plan.held() ? null : Json.map(
            Fields.PLAN_ID, plan.planId(),
            Fields.PERIOD, plan.period(),
            Fields.REGION, plan.region(),
            Fields.CHILDREN, plan.access() == Access.MAX ? null : plan.children(),
            Fields.STATUS, plan.status(),
            Fields.TRIAL_END, Json.iso(plan.trialEnd()),
            Fields.PERIOD_END, Json.iso(plan.periodEnd()),
            Fields.CANCEL_AT_PERIOD_END, plan.cancelAtPeriodEnd(),
            // Set to end: what comes after (`free` / `none`; null — set to end before 2026-11-26) and who is deleted then.
            Fields.AFTER_CANCEL, plan.afterCancel() == null ? null : plan.afterCancel().wire(),
            Fields.CHILDREN_TO_REMOVE, plan.childrenToRemove(),
            // The lower plan that begins when this period ends, and who is deleted then; null — it renews as it is.
            Fields.CHANGE, plan.next() == null ? null : Json.map(
                Fields.TIER, plan.next().tier().wire(),
                Fields.PERIOD, plan.next().period(),
                Fields.AT, Json.iso(plan.next().at()),
                Fields.CHILDREN_TO_REMOVE, plan.next().childrenToRemove()),
            Fields.STARTED_AT, Json.iso(plan.startedAt()),
            // The owner's free months: until when nothing is charged; null — none.
            Fields.GIFT_UNTIL, Json.iso(plan.giftUntil()),
            // The last moment of the right of withdrawal (14 days from the start), while it lasts; null — none (gift, over).
            Fields.WITHDRAW_UNTIL, Json.iso(withdrawUntil(plan)),
            Fields.RETENTION_TAKEN, plan.retentionTaken(),
            // A discount now and the day the full price comes back.
            Fields.DISCOUNT, plan.discount() == null ? null : Json.map(
                Fields.PERCENT_OFF, plan.discount().percentOff(),
                Fields.AMOUNT_OFF, plan.discount().amountOff(),
                Fields.CURRENCY, plan.discount().currency(),
                Fields.FULL_FROM, Json.iso(plan.discount().fullFrom())),
            // The next payment as Stripe will charge it, and the one after.
            Fields.PAYMENTS, next == null ? null : Json.map(
                Fields.CURRENCY, next.currency(),
                Fields.FULL, next.full(),
                Fields.NEXT, Json.map(Fields.AT, Json.iso(next.next()), Fields.AMOUNT, next.nextAmount()),
                Fields.THEN, Json.map(Fields.AT, Json.iso(next.then()), Fields.AMOUNT, next.thenAmount()),
                Fields.DISCOUNT_UNTIL, Json.iso(next.discountUntil()),
                Fields.DISCOUNT_FOREVER, next.discountForever())),
        Fields.GIFT, null);
  }

  private Map<String, String> planNames(PlanTier tier) {
    try {
      return Catalog.namesOf(billing.catalog(), tier);
    } catch (StripeException err) {
      return null;
    }
  }

  // ---------------------------------------------------------------------------
  // The customer, and the codes a family came with
  // ---------------------------------------------------------------------------

  /**
   * The account's customer on a side of Stripe, made when it has none — with the parent's address (the invoices go
   * there), the language they pay in, and the codes they came with as found on the other side's customer.
   */
  private String ensureCustomer(int parentId, String email, Lang lang, BillingMode mode) throws StripeException {
    String id = customerOf(parentId, mode);
    if (id != null) return id;
    CustomerCreateParams.Builder params = CustomerCreateParams.builder()
        .setEmail(email)
        .addPreferredLocale(lang.wire())
        .putMetadata(META_PARENT, String.valueOf(parentId));
    // The codes the family came with go with it from the sandbox to real money.
    BillingMode other = mode == BillingMode.LIVE ? BillingMode.TEST : BillingMode.LIVE;
    String there = customerOf(parentId, other);
    if (there != null && billing.configured(other)) {
      try {
        Customer was = billing.client(other).v1().customers().retrieve(there, CustomerRetrieveParams.builder().build());
        if (was.getMetadata() != null) {
          for (String key : List.of(META_SIGNUP_OFFER, META_SIGNUP_PROMO)) if (was.getMetadata().get(key) != null) params.putMetadata(key, was.getMetadata().get(key));
        }
      } catch (StripeException err) {
        log.warn("[billing] codes of account {} not read on the {} side: {}", parentId, other.wire(), err.getMessage());
      }
    }
    Customer customer = billing.client(mode).v1().customers().create(params.build());
    keepCustomer(parentId, mode, customer.getId());
    return customer.getId();
  }

  /** Stripe's invoices and receipts follow the language the parent pays in now, not the one of the first payment. */
  private void speak(BillingMode mode, String customerId, Lang lang) throws StripeException {
    billing.client(mode).v1().customers().update(customerId, CustomerUpdateParams.builder().addPreferredLocale(lang.wire()).build());
  }

  /** The account's customer in the Stripe the paid mode uses, made when it has none; null — no such account. */
  String customerFor(int parentId, Lang lang) throws StripeException {
    String email = tx.execute((status) -> parents.findById(parentId).map(Parent::getEmail).orElse(null));
    return email == null ? null : ensureCustomer(parentId, email, lang, billing.mode());
  }

  /** Whether the account is on the free plan for sure: Stripe out of reach is «no». */
  boolean onFree(int parentId) {
    try {
      Access access = read(parentId).access();
      return access == Access.FREE || access == Access.NONE;
    } catch (StripeException err) {
      log.error("[billing] plan of account {} not read: {}", parentId, err.getMessage());
      return false;
    }
  }

  /** Why a personal code (the engagement letter's) cannot be taken by this customer for this period; null — it can, or it is not personal. */
  private ApiError refusalOf(PromotionCode code, String customer, BillingPeriod period) {
    String meant = code.getMetadata() == null ? null : code.getMetadata().get(EngagementPerksService.META_PERSONAL);
    if (code.getCustomer() != null && !code.getCustomer().equals(customer)) return ApiError.PROMO_OTHER_ACCOUNT;
    if (meant == null) return null;
    if (showcase.active().campaign() != null) return ApiError.PROMO_CAMPAIGN;
    if (period == null || meant.equals(period.wire())) return null;
    return BillingPeriod.MONTH.wire().equals(meant) ? ApiError.PROMO_MONTH_ONLY : ApiError.PROMO_YEAR_ONLY;
  }

  /** A code typed at the payment: what it takes off, or a refusal that says why. */
  public Map<String, Object> checkCode(int parentId, String text, BillingPeriod period) {
    BillingMode mode = billing.mode();
    try {
      PromotionCode code = findCode(mode, text);
      if (code == null) {
        boolean known = text != null && !text.isBlank() && billing.configured(mode) && !billing.client(mode).v1().promotionCodes()
            .list(PromotionCodeListParams.builder().setCode(text.strip()).setLimit(1L).build()).getData().isEmpty();
        throw new HttpError(known ? ApiError.PROMO_EXPIRED : ApiError.PROMO_NOT_FOUND);
      }
      ApiError refusal = refusalOf(code, customerOf(parentId, mode), period);
      if (refusal != null) throw new HttpError(refusal);
      return Json.map(Fields.CODE, code.getCode(), Fields.PERCENT, couponOf(code).getPercentOff());
    } catch (StripeException err) {
      log.error("[billing] code not checked: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  /** An active promotion code of Stripe by its text, with its coupon — or null for one Stripe has not, or has spent. */
  private PromotionCode findCode(BillingMode mode, String text) throws StripeException {
    if (text == null || text.isBlank() || !billing.configured(mode)) return null;
    PromotionCode code = billing.client(mode).v1().promotionCodes().list(PromotionCodeListParams.builder()
        .setCode(text.strip()).setActive(true).setLimit(1L).addExpand(EXPAND_LIST_PROMO_COUPON).build())
        .getData().stream().findFirst().orElse(null);
    Coupon coupon = code == null ? null : couponOf(code);
    if (code == null || coupon == null || !Boolean.TRUE.equals(coupon.getValid())) return null;
    // How many times a code was used is Stripe's count: a spent code is no code.
    if (code.getMaxRedemptions() != null && code.getTimesRedeemed() != null && code.getTimesRedeemed() >= code.getMaxRedemptions()) return null;
    return code;
  }

  private static Coupon couponOf(PromotionCode code) {
    return code.getPromotion() == null ? null : code.getPromotion().getCouponObject();
  }

  /** What a code gives, read off its coupon and metadata (`PromoReward`). */
  static PromoReward rewardOf(PromotionCode code) {
    Coupon coupon = couponOf(code);
    if (coupon != null && Plans.freeForever(coupon.getPercentOff(), coupon.getDuration())) return PromoReward.LIFETIME_FREE;
    if (coupon != null && Plans.fullDiscount(coupon.getPercentOff())) return PromoReward.ZERO_PRICE_CHECKOUT;
    if (trialDaysOf(code) != null) return PromoReward.EXTENDED_TRIAL;
    return PromoReward.PERCENT_DISCOUNT;
  }

  private static Integer trialDaysOf(PromotionCode code) {
    String days = code.getMetadata() == null ? null : code.getMetadata().get(META_TRIAL_DAYS);
    try {
      int value = days == null ? 0 : Integer.parseInt(days.strip());
      return value > 0 ? value : null;
    } catch (NumberFormatException err) {
      return null;
    }
  }

  /** A code as the sign-in page may show it: its text and what it gives; null — Stripe has no such usable code. */
  public record CodeView(String code, PromoReward reward) {}

  public CodeView codeView(String text) {
    try {
      PromotionCode code = findCode(billing.mode(), text);
      return code == null ? null : new CodeView(code.getCode(), rewardOf(code));
    } catch (StripeException err) {
      log.error("[billing] promotion code not checked: {}", err.getMessage());
      return null;
    }
  }

  /**
   * A parent signed in, perhaps with the codes of the link they came by: `offer` (`?offer=`) and `promo` (a partner's
   * `?promo=`). The first of each is written on their Stripe customer (made now when it is not there); a code free for
   * ever makes Family theirs at once, whatever the paid mode (a subscription of nothing — Stripe counts the use). Answers
   * what the partner's code gives, or null. Never stops a sign-in: Stripe out of reach is logged.
   */
  public PromoReward signedIn(int parentId, String email, String offer, String promo, String country, Lang lang) {
    BillingMode mode = billing.mode();
    if (!billing.configured(mode)) return null;
    boolean codes = (offer != null && !offer.isBlank()) || (promo != null && !promo.isBlank());
    try {
      if (!codes && !marketing.paidModeOn()) return null;
      String customer = ensureCustomer(parentId, email, lang, mode);
      PromotionCode partner = findCode(mode, promo);
      Map<String, String> was = billing.client(mode).v1().customers().retrieve(customer, CustomerRetrieveParams.builder().build()).getMetadata();
      CustomerUpdateParams.Builder update = CustomerUpdateParams.builder();
      boolean changed = false;
      if (offer != null && Plans.isCode(offer) && (was == null || was.get(META_SIGNUP_OFFER) == null)) {
        update.putMetadata(META_SIGNUP_OFFER, offer.strip());
        changed = true;
      }
      if (partner != null && (was == null || was.get(META_SIGNUP_PROMO) == null)) {
        update.putMetadata(META_SIGNUP_PROMO, partner.getCode());
        changed = true;
      }
      if (changed) billing.client(mode).v1().customers().update(customer, update.build());
      if (partner == null) return null;
      PromoReward reward = rewardOf(partner);
      // Redeemed in Stripe at once, whatever the paid mode — Stripe counts the use, and Family is theirs once paying is on.
      if (reward == PromoReward.LIFETIME_FREE && !read(parentId).held()) {
        freeSubscription(parentId, email, country, partner.getId(), lang);
      }
      return reward;
    } catch (StripeException | HttpError err) {
      log.error("[billing] codes of account {} not taken at sign-in: {}", parentId, err.getMessage());
      return null;
    }
  }

  /** A code typed in the cabinet: taken as if the parent had come with it. */
  public PromoReward takeCode(int parentId, String email, String text, String country, Lang lang) {
    return signedIn(parentId, email, null, text, country, lang);
  }

  // ---------------------------------------------------------------------------
  // What a parent does
  // ---------------------------------------------------------------------------

  /** The region of a visitor's country, else the fallback region. */
  private static String regionOf(Catalog.View view, String country) {
    Catalog.Region region = Catalog.regionFor(view.regions(), country);
    if (region == null) region = view.regions().stream().filter(Catalog.Region::fallback).findFirst().orElse(null);
    return region == null ? null : region.id();
  }

  /** The parent chose Basic: a subscription of its price of nothing, in their region. Not over Family — that is cancelled through `setCancel`. */
  public void chooseFree(int parentId, String email, String country, Lang lang) {
    Plan plan = planOrFail(parentId);
    if (plan.held()) throw new HttpError(ApiError.ALREADY_PAID);
    if (plan.subscriptionId() != null) return;
    try {
      if (makeZero(parentId, email, country, lang, PlanTier.FREE, Map.of()) == null) throw new HttpError(ApiError.INVALID_PLAN);
    } catch (StripeException err) {
      log.error("[billing] the free plan not made for account {}: {}", parentId, err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  /** What a checkout began with: Stripe's session for the page, or — for a code that is free for ever — Family at once and no payment at all. */
  /** `intro` — the plan's start discount is on the session (the page then shows no field for a code). */
  public record Begun(String sessionId, String clientSecret, boolean gift, boolean intro) {}

  /**
   * Begins paying for Family: Stripe's Checkout in `elements` mode — the page draws the summary itself and mounts
   * Stripe's address and card fields beside it. `promo` — a code from the link the parent came by (or, with none, the
   * partner's code the account came with): applied if Stripe has it usable, refused neutrally otherwise
   * (`offer_inactive`, spec §3.5). A code of a coupon 100 % off for ever makes Family theirs with no checkout (a
   * subscription of nothing — Stripe counts the use); a code with `trial_days` gives that trial instead of the plan's.
   */
  public Begun checkout(int parentId, String email, Catalog.Order order, String promo, Lang lang, String returnUrl) throws StripeException {
    Plan plan = planOrFail(parentId);
    // A family on Basic may pay for Family; anything else it holds is changed, not bought again.
    boolean upgrade = plan.access() == Access.BASIC && Catalog.tierOf(billing.catalog(), order.planId()) == PlanTier.FAMILY;
    if (plan.held() && !upgrade) throw new HttpError(ApiError.ALREADY_PAID);
    BillingMode mode = billing.mode();
    String customer = ensureCustomer(parentId, email, lang, mode);
    speak(mode, customer, lang);

    boolean given = promo != null && !promo.isBlank();
    if (!given) {
      // The partner's code the family came with is theirs at the payment too.
      Map<String, String> meta = billing.client(mode).v1().customers().retrieve(customer, CustomerRetrieveParams.builder().build()).getMetadata();
      promo = meta == null ? null : meta.get(META_SIGNUP_PROMO);
    }
    PromotionCode code = promo == null || promo.isBlank() ? null : findCode(mode, promo);
    if (given && code == null) throw new HttpError(ApiError.OFFER_INACTIVE);
    ApiError refusal = code == null ? null : refusalOf(code, customer, order.period());
    if (refusal != null && given) throw new HttpError(refusal);
    if (refusal != null) code = null;
    boolean fullDiscount = false;
    // A family that pays already begins no trial.
    Integer trialDays = upgrade ? null : order.trialDays();
    if (code != null) {
      PromoReward reward = rewardOf(code);
      if (reward == PromoReward.LIFETIME_FREE) {
        freeSubscription(parentId, email, order, code.getId(), lang);
        return new Begun(null, null, true, false);
      }
      fullDiscount = reward == PromoReward.ZERO_PRICE_CHECKOUT;
      if (trialDaysOf(code) != null && !upgrade) trialDays = trialDaysOf(code);
    }

    SessionCreateParams.Builder params = SessionCreateParams.builder()
        .setMode(SessionCreateParams.Mode.SUBSCRIPTION)
        .setUiMode(SessionCreateParams.UiMode.ELEMENTS)
        .setReturnUrl(returnUrl)
        .setCustomer(customer)
        .setCustomerUpdate(SessionCreateParams.CustomerUpdate.builder().setAddress(SessionCreateParams.CustomerUpdate.Address.AUTO).setName(SessionCreateParams.CustomerUpdate.Name.AUTO).build())
        .setClientReferenceId(String.valueOf(parentId))
        .setBillingAddressCollection(SessionCreateParams.BillingAddressCollection.REQUIRED)
        // A card only — Apple Pay and Google Pay come with it as its wallets; no Link and its «optional» sign-up block.
        .addPaymentMethodType(SessionCreateParams.PaymentMethodType.CARD)
        // Even when nothing is due — a code of 100 % — the card is taken: it pays once the discount is over.
        .setPaymentMethodCollection(SessionCreateParams.PaymentMethodCollection.ALWAYS)
        // The cards the account already has are offered in Stripe's card field — every one, whatever way it was saved
        // (a card added in the cabinet is `unspecified`) — beside «a new card». They are removed in the cabinet only.
        .setSavedPaymentMethodOptions(SessionCreateParams.SavedPaymentMethodOptions.builder()
            .addAllowRedisplayFilter(SessionCreateParams.SavedPaymentMethodOptions.AllowRedisplayFilter.ALWAYS)
            .addAllowRedisplayFilter(SessionCreateParams.SavedPaymentMethodOptions.AllowRedisplayFilter.LIMITED)
            .addAllowRedisplayFilter(SessionCreateParams.SavedPaymentMethodOptions.AllowRedisplayFilter.UNSPECIFIED)
            .setPaymentMethodRemove(SessionCreateParams.SavedPaymentMethodOptions.PaymentMethodRemove.DISABLED)
            .build())
        .setAutomaticTax(SessionCreateParams.AutomaticTax.builder().setEnabled(billing.taxReady()).build())
        .setIntegrationIdentifier(INTEGRATION + BillingService.randomLetters(8))
        .addLineItem(SessionCreateParams.LineItem.builder().setPrice(order.planPriceId()).setQuantity(1L).build())
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .putMetadata(BillingService.META_LANG, lang.wire());
    if (order.extraChildren() > 0) params.addLineItem(SessionCreateParams.LineItem.builder().setPrice(order.extraPriceId()).setQuantity((long) order.extraChildren()).build());
    // Stripe takes one discount: a code given already; else the plan's start discount (the first month −30 %), which
    // shuts the field to type a code into; else that field.
    boolean intro = code == null && order.introCouponId() != null;
    if (code != null) params.addDiscount(SessionCreateParams.Discount.builder().setPromotionCode(code.getId()).build());
    else if (intro) params.addDiscount(SessionCreateParams.Discount.builder().setCoupon(order.introCouponId()).build());
    else params.setAllowPromotionCodes(true);
    SessionCreateParams.SubscriptionData.Builder subscription = SessionCreateParams.SubscriptionData.builder()
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .putMetadata(BillingService.META_LANG, lang.wire());
    // A trial on top of a whole price taken off says nothing but «0 today» twice.
    if (trialDays != null && !fullDiscount) subscription.setTrialPeriodDays((long) trialDays);
    params.setSubscriptionData(subscription.build());
    Session session = billing.client(mode).v1().checkout().sessions().create(params.build());
    return new Begun(session.getId(), session.getClientSecret(), false, intro);
  }

  /** Family for nothing by a code of a coupon free for ever, in the region of the parent's country, yearly, the children the plan includes. */
  private void freeSubscription(int parentId, String email, String country, String promotionCodeId, Lang lang) throws StripeException {
    Catalog.View view = billing.catalog();
    String planId = Catalog.paidPlanId(view);
    Catalog.OrderResult result = planId == null ? null : Catalog.order(view, planId, regionOf(view, country), BillingPeriod.YEAR, Catalog.childrenIncluded(view, planId));
    if (result == null || result.order() == null) throw new HttpError(ApiError.INVALID_PLAN);
    freeSubscription(parentId, email, result.order(), promotionCodeId, lang);
  }

  /**
   * Family for nothing, for ever, by a promotion code of a coupon 100 % off for ever: a subscription made straight in
   * Stripe with the code as its discount — no Checkout, no card (nothing is ever due), no trial. Stripe redeems the
   * code: its `times_redeemed` grows and a code of `max_redemptions` is spent there (the owner's codes `FREE-…` are one
   * family each). Stripe refusing the code (spent meanwhile, archived) is `offer_inactive`, as everywhere. The Basic
   * subscription it replaces ends.
   */
  private void freeSubscription(int parentId, String email, Catalog.Order order, String promotionCodeId, Lang lang) throws StripeException {
    BillingMode mode = billing.mode();
    String customer = ensureCustomer(parentId, email, lang, mode);
    SubscriptionCreateParams.Builder params = SubscriptionCreateParams.builder()
        .setCustomer(customer)
        .addItem(SubscriptionCreateParams.Item.builder().setPrice(order.planPriceId()).setQuantity(1L).build())
        .addDiscount(SubscriptionCreateParams.Discount.builder().setPromotionCode(promotionCodeId).build())
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .putMetadata(BillingService.META_LANG, lang.wire());
    if (order.extraChildren() > 0) params.addItem(SubscriptionCreateParams.Item.builder().setPrice(order.extraPriceId()).setQuantity((long) order.extraChildren()).build());
    Subscription made;
    try {
      made = billing.client(mode).v1().subscriptions().create(params.build());
    } catch (InvalidRequestException err) {
      log.info("[billing] promotion code {} refused by Stripe for account {}: {}", promotionCodeId, parentId, err.getMessage());
      throw new HttpError(ApiError.OFFER_INACTIVE);
    }
    endOthers(mode, customer, made.getId());
  }

  /** Every other subscription of the customer that is still on ends — Basic once Family begins. */
  private void endOthers(BillingMode mode, String customerId, String keep) throws StripeException {
    for (Subscription other : billing.client(mode).v1().subscriptions().list(SubscriptionListParams.builder().setCustomer(customerId).setLimit(SUBSCRIPTIONS_READ).build()).getData()) {
      if (other.getId().equals(keep) || ENDED.contains(other.getStatus())) continue;
      // A paid plan replaced by another: what is left of it goes to the customer's balance, for its next invoice.
      boolean paid = paidItem(other, billing.catalog(mode)) != null && ACTIVE.equals(other.getStatus());
      if (paid) cancelToBalance(mode, other.getId());
      else if (freeMonths(other)) cancelGifted(mode, other);
      else billing.client(mode).v1().subscriptions().cancel(other.getId());
      log.info("[billing] subscription {} of customer {} ended: {} replaces it", other.getId(), customerId, keep);
    }
    forget(customerId);
  }

  /**
   * A paid subscription ends now, and Stripe puts what is left of it on the customer's balance: the invoice of the
   * remainder is closed at once (by itself Stripe would close it an hour later).
   */
  private void cancelToBalance(BillingMode mode, String subscriptionId) throws StripeException {
    var client = billing.client(mode);
    client.v1().subscriptions().cancel(subscriptionId, SubscriptionCancelParams.builder().setProrate(true).setInvoiceNow(true).build());
    for (Invoice invoice : client.v1().invoices().list(InvoiceListParams.builder().setSubscription(subscriptionId).setStatus(InvoiceListParams.Status.DRAFT).build()).getData()) {
      client.v1().invoices().finalizeInvoice(invoice.getId());
    }
  }

  /**
   * A subscription in the owner's free months ends now. For Stripe it is in a trial, so nothing is left of it; what the
   * family paid for days still ahead, before the gift began, is put on its balance here.
   */
  private void cancelGifted(BillingMode mode, Subscription subscription) throws StripeException {
    var client = billing.client(mode);
    Remainder left = remainderOf(client.v1().invoices().list(InvoiceListParams.builder()
        .setSubscription(subscription.getId()).setStatus(InvoiceListParams.Status.PAID).setLimit(SUBSCRIPTIONS_READ).build()).getData(), Instant.now());
    if (left.amount() > 0) credit(mode, subscription, left);
    client.v1().subscriptions().cancel(subscription.getId());
  }

  /** Once per subscription: two events of one change, or a try again, must not credit it twice. */
  private void credit(BillingMode mode, Subscription subscription, Remainder left) throws StripeException {
    try {
      billing.client(mode).v1().customers().balanceTransactions().create(subscription.getCustomer(), com.stripe.param.CustomerBalanceTransactionCreateParams.builder()
          .setAmount(-left.amount())
          .setCurrency(left.currency())
          .setDescription("Unused paid time of " + subscription.getId())
          .build(),
          com.stripe.net.RequestOptions.builder().setIdempotencyKey(CREDIT_KEY + subscription.getId()).build());
    } catch (com.stripe.exception.IdempotencyException err) {
      return;
    }
    log.info("[billing] {} {} of {} put on the balance of {}", left.amount(), left.currency(), subscription.getId(), subscription.getCustomer());
  }

  private static final String CREDIT_KEY = "gift-remainder-";

  /** What paid invoices still have ahead of a moment, in minor units. */
  record Remainder(long amount, String currency) {}

  static Remainder remainderOf(List<Invoice> paid, Instant now) {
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

  /** Change the paid plan: how many children, or the period. Stripe prorates. */
  public void change(int parentId, Integer children, BillingPeriod period) throws StripeException {
    Plan plan = familyOrFail(parentId);
    if (plan.next() != null) throw new HttpError(ApiError.PLAN_CHANGING);
    Subscription subscription = billing.client().v1().subscriptions().retrieve(plan.subscriptionId());
    Catalog.View view = billing.catalog();
    BillingPeriod nextPeriod = period != null ? period : Wire.of(BillingPeriod.class, plan.period());
    int nextChildren = children != null ? children : plan.children() == null ? Catalog.childrenIncluded(view, plan.planId()) : plan.children();
    // A place in the plan cannot be given up while a child's profile is in it: the profile goes first.
    if (children != null && nextChildren < tx.execute((status) -> childProfiles.countByParentId(parentId))) throw new HttpError(ApiError.CHILDREN_IN_USE);
    Catalog.OrderResult result = Catalog.order(view, plan.planId(), plan.region(), nextPeriod, nextChildren);
    if (result.refusal() == Catalog.Refusal.BAD_CHILDREN) throw new HttpError(ApiError.INVALID_CHILDREN);
    if (result.order() == null) throw new HttpError(ApiError.INVALID_PLAN);
    SubscriptionUpdateParams.Builder update = SubscriptionUpdateParams.builder().setProrationBehavior(SubscriptionUpdateParams.ProrationBehavior.CREATE_PRORATIONS);
    for (ItemChange change : itemChanges(subscription, view, result.order())) update.addItem(updateItem(change));
    // Another period: as the showcase offers it to an account with a paid plan (`members`) — switched off is refused,
    // its coupon (the everyday or the season's) is added to the discounts the subscription already has.
    if (period != null && !period.wire().equals(plan.period())) {
      boolean family = Catalog.tierOf(view, plan.planId()) == PlanTier.FAMILY;
      com.pulsarkids.api.model.billing.OfferChoice choice = !family ? com.pulsarkids.api.model.billing.OfferChoice.STANDARD : showcase.active().of(com.pulsarkids.api.model.marketing.ShowcaseAudience.MEMBERS).of(period);
      if (choice == com.pulsarkids.api.model.billing.OfferChoice.OFF) throw new HttpError(ApiError.PERIOD_UNAVAILABLE);
      String coupon = Catalog.offerCouponId(view, plan.planId(), period, choice);
      if (coupon != null) {
        for (String discount : subscription.getDiscounts() == null ? List.<String>of() : subscription.getDiscounts()) {
          update.addDiscount(SubscriptionUpdateParams.Discount.builder().setDiscount(discount).build());
        }
        update.addDiscount(SubscriptionUpdateParams.Discount.builder().setCoupon(coupon).build());
      }
    }
    billing.client().v1().subscriptions().update(subscription.getId(), update.build());
    forget(plan.customerId());
  }

  // ---------------------------------------------------------------------------
  // Down to a lower paid plan: at the end of the period paid for
  // ---------------------------------------------------------------------------

  /**
   * Family goes down to Basic when its paid period (or its trial) ends: until then all is as it is and nothing is charged,
   * that day Stripe's schedule of the subscription puts Basic's price in its place and charges it, and the webhook deletes
   * the children Basic has no room for (`movedBy`). A discount of Family's does not go to Basic. Chosen anew — the choice
   * before it is replaced. Refused: not on Family, set to end, a renewal not paid, more children left than there is room.
   */
  public void moveDown(int parentId, BillingPeriod period, List<String> childrenToRemove) throws StripeException {
    Plan plan = familyOrFail(parentId);
    if (plan.access() != Access.FAMILY || plan.cancelAtPeriodEnd()) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    if (OVERDUE.contains(plan.status())) throw new HttpError(ApiError.PAYMENT_OVERDUE);
    Catalog.View view = billing.catalog();
    String basic = Catalog.planId(view, PlanTier.BASIC);
    Catalog.Order order = basic == null ? null : Catalog.order(view, basic, plan.region(), period, Catalog.childrenIncluded(view, basic)).order();
    if (order == null) throw new HttpError(ApiError.INVALID_PLAN);
    long left = tx.execute((status) -> childProfiles.countByParentId(parentId)) - childrenToRemove.stream().distinct().count();
    if (!planRights.of(PlanTier.BASIC).unlimitedChildren() && left > order.children()) throw new HttpError(ApiError.CHILDREN_IN_USE);
    unschedule(plan);
    var client = billing.client();
    SubscriptionSchedule schedule = client.v1().subscriptionSchedules().create(SubscriptionScheduleCreateParams.builder().setFromSubscription(plan.subscriptionId()).build());
    try {
      SubscriptionSchedule.Phase now = schedule.getPhases().stream()
          .filter((phase) -> phase.getStartDate().equals(schedule.getCurrentPhase().getStartDate())).findFirst().orElseThrow();
      client.v1().subscriptionSchedules().update(schedule.getId(), SubscriptionScheduleUpdateParams.builder()
          .setEndBehavior(SubscriptionScheduleUpdateParams.EndBehavior.RELEASE)
          .setProrationBehavior(SubscriptionScheduleUpdateParams.ProrationBehavior.NONE)
          .addPhase(same(now))
          .addPhase(SubscriptionScheduleUpdateParams.Phase.builder()
              .addItem(SubscriptionScheduleUpdateParams.Phase.Item.builder().setPrice(order.planPriceId()).setQuantity(1L).build())
              .setDuration(SubscriptionScheduleUpdateParams.Phase.Duration.builder()
                  .setInterval(period == BillingPeriod.YEAR ? SubscriptionScheduleUpdateParams.Phase.Duration.Interval.YEAR : SubscriptionScheduleUpdateParams.Phase.Duration.Interval.MONTH)
                  .setIntervalCount(1L)
                  .build())
              // Basic's own period begins that day: without this Stripe keeps Family's and does not charge for Basic.
              .setBillingCycleAnchor(SubscriptionScheduleUpdateParams.Phase.BillingCycleAnchor.PHASE_START)
              .setProrationBehavior(SubscriptionScheduleUpdateParams.Phase.ProrationBehavior.NONE)
              .setDiscounts(com.stripe.param.common.EmptyParam.EMPTY)
              .putMetadata(META_PARENT, String.valueOf(parentId))
              .putMetadata(META_MOVED, PlanTier.BASIC.wire())
              .putMetadata(META_MOVED_REMOVE, String.join(",", childrenToRemove))
              .build())
          .build());
    } catch (StripeException err) {
      release(billing.mode(), schedule.getId());
      throw err;
    } finally {
      forget(plan.customerId());
    }
    log.info("[billing] account {} goes down to Basic ({}) with the end of its period", parentId, period.wire());
  }

  /** The phase of a schedule that is on now, unchanged. */
  private static SubscriptionScheduleUpdateParams.Phase same(SubscriptionSchedule.Phase now) {
    SubscriptionScheduleUpdateParams.Phase.Builder phase = SubscriptionScheduleUpdateParams.Phase.builder()
        .setStartDate(now.getStartDate())
        .setEndDate(now.getEndDate());
    if (now.getTrialEnd() != null) phase.setTrialEnd(now.getTrialEnd());
    for (SubscriptionSchedule.Phase.Item item : now.getItems()) {
      phase.addItem(SubscriptionScheduleUpdateParams.Phase.Item.builder().setPrice(item.getPrice()).setQuantity(item.getQuantity()).build());
    }
    for (SubscriptionSchedule.Phase.Discount had : now.getDiscounts() == null ? List.<SubscriptionSchedule.Phase.Discount>of() : now.getDiscounts()) {
      SubscriptionScheduleUpdateParams.Phase.Discount.Builder discount = SubscriptionScheduleUpdateParams.Phase.Discount.builder();
      if (had.getDiscount() != null) discount.setDiscount(had.getDiscount());
      else if (had.getPromotionCode() != null) discount.setPromotionCode(had.getPromotionCode());
      else discount.setCoupon(had.getCoupon());
      phase.addDiscount(discount.build());
    }
    return phase.build();
  }

  /** The subscription goes on as it is: whatever its schedule was to change is forgotten. */
  private void unschedule(Plan plan) throws StripeException {
    release(billing.mode(), billing.client().v1().subscriptions().retrieve(plan.subscriptionId()).getSchedule());
  }

  private void release(BillingMode mode, String scheduleId) throws StripeException {
    if (scheduleId == null) return;
    var schedules = billing.client(mode).v1().subscriptionSchedules();
    String status = schedules.retrieve(scheduleId).getStatus();
    if (SCHEDULE_ACTIVE.equals(status) || SCHEDULE_NOT_STARTED.equals(status)) schedules.release(scheduleId);
  }

  // ---------------------------------------------------------------------------
  // Adding children: shown first (what is due now), charged when the parent approves
  // ---------------------------------------------------------------------------

  /** One line of a subscription as it should be after a change: the plan's, or the extra children's (a new one has no `id`). */
  private record ItemChange(String id, String price, Long quantity, boolean deleted) {}

  /** The lines a subscription needs for an order: the plan's price, and the extra-child line — kept, made, or taken away. */
  private static List<ItemChange> itemChanges(Subscription subscription, Catalog.View view, Catalog.Order order) {
    List<ItemChange> out = new ArrayList<>();
    boolean extraKept = false;
    for (SubscriptionItem item : subscription.getItems().getData()) {
      PlanKind kind = Catalog.kindOf(view, item.getPrice().getProduct());
      if (kind == PlanKind.PAID) {
        out.add(new ItemChange(item.getId(), order.planPriceId(), null, false));
      } else if (kind == PlanKind.EXTRA_CHILD) {
        extraKept = order.extraChildren() > 0;
        out.add(extraKept ? new ItemChange(item.getId(), order.extraPriceId(), (long) order.extraChildren(), false) : new ItemChange(item.getId(), null, null, true));
      }
    }
    if (!extraKept && order.extraChildren() > 0) out.add(new ItemChange(null, order.extraPriceId(), (long) order.extraChildren(), false));
    return out;
  }

  private static SubscriptionUpdateParams.Item updateItem(ItemChange change) {
    SubscriptionUpdateParams.Item.Builder item = SubscriptionUpdateParams.Item.builder();
    if (change.id() != null) item.setId(change.id());
    if (change.deleted()) return item.setDeleted(true).build();
    item.setPrice(change.price());
    if (change.quantity() != null) item.setQuantity(change.quantity());
    return item.build();
  }

  private static InvoiceCreatePreviewParams.SubscriptionDetails.Item previewItem(ItemChange change) {
    InvoiceCreatePreviewParams.SubscriptionDetails.Item.Builder item = InvoiceCreatePreviewParams.SubscriptionDetails.Item.builder();
    if (change.id() != null) item.setId(change.id());
    if (change.deleted()) return item.setDeleted(true).build();
    item.setPrice(change.price());
    if (change.quantity() != null) item.setQuantity(change.quantity());
    return item.build();
  }

  /**
   * What adding `add` children costs now, as Stripe works it out: the extra children's price for the days left of the
   * period, tax included where it is added on top. `prorationDate` fixes the moment the days are counted from — the
   * same date is given to Stripe again when the parent approves, so what was shown is what is charged. A trial
   * charges nothing now: the children are in the first charge after it.
   */
  public record ChildrenQuote(int add, int children, int childrenAfter, long amount, String currency, long prorationDate, boolean trialing, Instant nextCharge) {}

  private record Quoted(ChildrenQuote quote, Subscription subscription, List<ItemChange> changes, Plan plan) {}

  private Quoted quote(int parentId, int add, Long givenDate) throws StripeException {
    Plan plan = familyOrFail(parentId);
    if (plan.cancelAtPeriodEnd()) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    if (plan.next() != null) throw new HttpError(ApiError.PLAN_CHANGING);
    if (add < 1) throw new HttpError(ApiError.INVALID_CHILDREN);
    Subscription subscription = billing.client().v1().subscriptions().retrieve(plan.subscriptionId());
    Catalog.View view = billing.catalog();
    int now = plan.children() == null ? Catalog.childrenIncluded(view, plan.planId()) : plan.children();
    Catalog.OrderResult result = Catalog.order(view, plan.planId(), plan.region(), Wire.of(BillingPeriod.class, plan.period()), now + add);
    if (result.refusal() == Catalog.Refusal.BAD_CHILDREN) throw new HttpError(ApiError.INVALID_CHILDREN);
    if (result.order() == null) throw new HttpError(ApiError.INVALID_PLAN);
    List<ItemChange> changes = itemChanges(subscription, view, result.order());

    long date = givenDate != null ? givenDate : Instant.now().getEpochSecond();
    InvoiceCreatePreviewParams.SubscriptionDetails.Builder details = InvoiceCreatePreviewParams.SubscriptionDetails.builder()
        .setProrationBehavior(InvoiceCreatePreviewParams.SubscriptionDetails.ProrationBehavior.ALWAYS_INVOICE)
        .setProrationDate(date);
    for (ItemChange change : changes) details.addItem(previewItem(change));
    Invoice preview = billing.client().v1().invoices().createPreview(InvoiceCreatePreviewParams.builder()
        .setCustomer(subscription.getCustomer())
        .setSubscription(subscription.getId())
        .setSubscriptionDetails(details.build())
        .build());

    boolean trialing = TRIALING.equals(subscription.getStatus());
    long amount = 0;
    if (!trialing && preview.getLines() != null) {
      // Only the prorations are due now; the lines of the next renewal wait for it.
      for (InvoiceLineItem line : preview.getLines().getData()) {
        if (!isProration(line)) continue;
        long due = line.getAmount() == null ? 0 : line.getAmount();
        if (line.getDiscountAmounts() != null) for (InvoiceLineItem.DiscountAmount discount : line.getDiscountAmounts()) due -= discount.getAmount() == null ? 0 : discount.getAmount();
        if (line.getTaxes() != null) for (InvoiceLineItem.Tax tax : line.getTaxes()) if ("exclusive".equals(tax.getTaxBehavior()) && tax.getAmount() != null) due += tax.getAmount();
        amount += due;
      }
    }
    Instant next = trialing ? plan.trialEnd() : plan.periodEnd();
    return new Quoted(new ChildrenQuote(add, now, now + add, Math.max(0, amount), preview.getCurrency(), date, trialing, next), subscription, changes, plan);
  }

  private static boolean isProration(InvoiceLineItem line) {
    return line.getParent() != null && line.getParent().getSubscriptionItemDetails() != null && Boolean.TRUE.equals(line.getParent().getSubscriptionItemDetails().getProration());
  }

  /** What adding `add` children would cost now (nothing is charged or changed). */
  public ChildrenQuote quoteChildren(int parentId, int add) throws StripeException {
    return quote(parentId, add, null).quote();
  }

  /** What was charged for the children added. */
  public record ChildrenAdded(long charged, String currency) {}

  /**
   * The parent approved: the children are added and the amount shown is charged by Stripe at once (an invoice of the
   * prorations, paid with the card on the subscription). If the amount is no longer what was shown, or the card is
   * declined, nothing changes. The parent gets a letter about it.
   */
  public ChildrenAdded addChildren(int parentId, int add, long prorationDate, long shownAmount, Lang lang) throws StripeException {
    long now = Instant.now().getEpochSecond();
    if (prorationDate > now + 60 || prorationDate < now - PRORATION_DATE_TTL_SECONDS) throw new HttpError(ApiError.PRICE_CHANGED);
    Quoted quoted = quote(parentId, add, prorationDate);
    if (quoted.quote().amount() != shownAmount) throw new HttpError(ApiError.PRICE_CHANGED);

    SubscriptionUpdateParams.Builder update = SubscriptionUpdateParams.builder()
        .setProrationBehavior(SubscriptionUpdateParams.ProrationBehavior.ALWAYS_INVOICE)
        .setProrationDate(prorationDate)
        // A payment that does not go through leaves the subscription as it was.
        .setPaymentBehavior(SubscriptionUpdateParams.PaymentBehavior.ERROR_IF_INCOMPLETE)
        .addExpand(EXPAND_LATEST_INVOICE);
    for (ItemChange change : quoted.changes()) update.addItem(updateItem(change));
    Subscription updated;
    try {
      updated = billing.client().v1().subscriptions().update(quoted.subscription().getId(), update.build());
    } catch (CardException err) {
      log.warn("[billing] children not added for account {}: {}", parentId, err.getMessage());
      throw new HttpError(ApiError.PAYMENT_FAILED);
    } catch (StripeException err) {
      if (err.getCode() != null && err.getCode().startsWith("subscription_payment_intent")) throw new HttpError(ApiError.PAYMENT_FAILED);
      throw err;
    }
    forget(quoted.plan().customerId());
    Invoice invoice = updated.getLatestInvoiceObject();
    long charged = quoted.quote().trialing() || invoice == null || invoice.getAmountPaid() == null ? 0 : invoice.getAmountPaid();
    return new ChildrenAdded(charged, quoted.quote().currency());
  }

  /**
   * Family is set to end with its paid period: it works as it is until then, nothing more is charged, and Stripe is told why (`cancellation_details`). A
   * trial ends at its end, with nothing charged. What comes after is written on the subscription, for when it ends
   * (`endedBy`, the webhook): `FREE` — Basic (a customer that had a subscription falls back to it, `planOf`), and the
   * children Basic has no room for (`childrenToRemove`) are deleted; `NONE` — no plan at all, and every child is
   * deleted. «Відновити підписку» (`setCancel(false)`) takes it all back.
   */
  public boolean cancelAtPeriodEnd(int parentId, CancelReason reason, String comment, AfterCancel then, List<String> childrenToRemove) throws StripeException {
    Plan plan = familyOrFail(parentId);
    // A gift is not cancelled here (nothing is paid for it): the caller refuses.
    if (plan.access() == Access.MAX) return false;
    SubscriptionUpdateParams.CancellationDetails.Builder why = SubscriptionUpdateParams.CancellationDetails.builder();
    if (reason != null) why.setFeedback(SubscriptionUpdateParams.CancellationDetails.Feedback.valueOf(reason.name()));
    String said = comment == null ? null : comment.strip();
    if (said != null && !said.isEmpty()) why.setComment(said.length() > COMMENT_MAX ? said.substring(0, COMMENT_MAX) : said);
    var client = billing.client();
    unschedule(plan);
    client.v1().subscriptions().update(plan.subscriptionId(), SubscriptionUpdateParams.builder()
        .setCancelAtPeriodEnd(true)
        .setCancellationDetails(why.build())
        .putMetadata(META_AFTER_CANCEL, then.wire())
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .putMetadata(META_REMOVE_CHILDREN, then == AfterCancel.FREE ? String.join(",", childrenToRemove) : "")
        .build());
    forget(plan.customerId());
    log.info("[billing] account {} set Family to end with its period ({}), then {}", parentId, reason == null ? "no reason" : reason.wire(), then.wire());
    return true;
  }

  // ---------------------------------------------------------------------------
  // Withdrawal from the contract (EU 2011/83, art. 9 and 11a)
  // ---------------------------------------------------------------------------

  /** How long the right of withdrawal lasts from the start of Family. */
  static final java.time.Duration WITHDRAWAL_PERIOD = java.time.Duration.ofDays(14);
  /** On a Family withdrawn from: when (ISO) — Stripe keeps it, as the account itself is erased. */
  static final String META_WITHDRAWN_AT = "withdrawn_at";

  /** Until when the family may withdraw from its Family; null — it may not (no paid Family, a gift, 14 days are over). */
  static Instant withdrawUntil(Plan plan) {
    if (!plan.paying() || plan.startedAt() == null) return null;
    Instant until = plan.startedAt().plus(WITHDRAWAL_PERIOD);
    return Instant.now().isBefore(until) ? until : null;
  }

  /** What a withdrawal came to: what was given back (minor units; 0 — nothing was paid, a trial), and when it was received. */
  public record Withdrawn(long refunded, String currency, Instant at, String planId, String period, Instant startedAt) {}

  /**
   * The family withdraws from the contract: Family ends at once, and what it paid comes back less the share of the days
   * the service already ran (the terms, §8; Directive 2011/83, art. 14(3)) — a Stripe refund of each paid invoice for
   * the part of its time still ahead; Stripe sends the letter about the refund. Nothing paid (a trial) — nothing
   * refunded. 409 `withdrawal_closed` past the 14 days or for a gift; 409 `no_subscription` without Family.
   */
  public Withdrawn withdraw(int parentId) throws StripeException {
    Plan plan = familyOrFail(parentId);
    if (withdrawUntil(plan) == null) throw new HttpError(ApiError.WITHDRAWAL_CLOSED);
    var client = billing.client();
    Instant now = Instant.now();
    long end = plan.periodEnd() == null ? now.getEpochSecond() : plan.periodEnd().getEpochSecond();
    // Free months given by the owner are no part of what was paid for.
    Subscription held = client.v1().subscriptions().retrieve(plan.subscriptionId());
    if (freeMonths(held) && held.getMetadata().get(META_FREE_FROM) != null) end = Instant.parse(held.getMetadata().get(META_FREE_FROM)).getEpochSecond();
    long refunded = 0;
    String currency = null;
    for (Invoice invoice : client.v1().invoices().list(InvoiceListParams.builder()
        .setSubscription(plan.subscriptionId()).setStatus(InvoiceListParams.Status.PAID).setLimit(20L).build()).getData()) {
      long paid = invoice.getAmountPaid() == null ? 0 : invoice.getAmountPaid();
      if (paid <= 0) continue;
      // The share of the time this invoice paid for that is still ahead.
      long from = invoice.getCreated() == null ? now.getEpochSecond() : invoice.getCreated();
      double ahead = Math.max(0, Math.min(1, (double) (end - now.getEpochSecond()) / Math.max(1, end - from)));
      long amount = Math.min(paid, Math.round(paid * ahead));
      if (amount <= 0) continue;
      for (InvoicePayment payment : client.v1().invoicePayments().list(InvoicePaymentListParams.builder().setInvoice(invoice.getId()).build()).getData()) {
        if (!"paid".equals(payment.getStatus()) || payment.getPayment() == null) continue;
        RefundCreateParams.Builder refund = RefundCreateParams.builder()
            .setAmount(amount)
            .putMetadata(META_PARENT, String.valueOf(parentId))
            .putMetadata("reason", "withdrawal");
        if (payment.getPayment().getPaymentIntent() != null) refund.setPaymentIntent(payment.getPayment().getPaymentIntent());
        else if (payment.getPayment().getCharge() != null) refund.setCharge(payment.getPayment().getCharge());
        else continue;
        client.v1().refunds().create(refund.build());
        refunded += amount;
        currency = invoice.getCurrency();
        break;
      }
    }
    unschedule(plan);
    client.v1().subscriptions().update(plan.subscriptionId(), SubscriptionUpdateParams.builder()
        .putMetadata(META_WITHDRAWN_AT, now.toString())
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .build());
    client.v1().subscriptions().cancel(plan.subscriptionId(), SubscriptionCancelParams.builder()
        .setProrate(false)
        .setInvoiceNow(false)
        .setCancellationDetails(SubscriptionCancelParams.CancellationDetails.builder().setComment("withdrawal from the contract").build())
        .build());
    forget(plan.customerId());
    log.info("[billing] account {} withdrew from Family: {} {} refunded", parentId, refunded, currency == null ? "" : currency);
    return new Withdrawn(refunded, currency, now, plan.planId(), plan.period(), plan.startedAt());
  }

  /** How asking for the discount to stay ended — the caller turns all but `GIVEN` into a refusal. */
  public enum Retention { GIVEN, NOT_FAMILY, TAKEN, NONE }

  /**
   * The family stays and takes the discount offered instead of cancelling: the plan's `retention_coupon_<period>` on
   * its next invoice (a coupon `once`), at most once per subscription. Discounts the subscription already has stay.
   */
  public Retention takeRetention(int parentId) throws StripeException {
    Plan plan = familyOrFail(parentId);
    if (plan.access() == Access.MAX || plan.cancelAtPeriodEnd() || plan.next() != null) return Retention.NOT_FAMILY;
    if (plan.retentionTaken()) return Retention.TAKEN;
    Catalog.Coupon coupon = Catalog.retentionOf(billing.catalog(), plan.planId(), Wire.of(BillingPeriod.class, plan.period()));
    if (coupon == null) return Retention.NONE;
    Subscription subscription = billing.client().v1().subscriptions().retrieve(plan.subscriptionId());
    SubscriptionUpdateParams.Builder update = SubscriptionUpdateParams.builder().putMetadata(META_RETENTION, coupon.id());
    for (String discount : subscription.getDiscounts() == null ? List.<String>of() : subscription.getDiscounts()) {
      update.addDiscount(SubscriptionUpdateParams.Discount.builder().setDiscount(discount).build());
    }
    update.addDiscount(SubscriptionUpdateParams.Discount.builder().setCoupon(coupon.id()).build());
    billing.client().v1().subscriptions().update(subscription.getId(), update.build());
    forget(plan.customerId());
    log.info("[billing] account {} stays with {}", parentId, coupon.id());
    return Retention.GIVEN;
  }

  /**
   * «Відновити підписку»: keep a Family that was set to end with its period — it renews again, and what it was to
   * leave behind (no plan, the children to delete) is forgotten. A lower plan chosen for the end of the period
   * (`moveDown`) is forgotten too.
   */
  public void setCancel(int parentId, boolean cancel) throws StripeException {
    Plan plan = familyOrFail(parentId);
    unschedule(plan);
    SubscriptionUpdateParams.Builder update = SubscriptionUpdateParams.builder().setCancelAtPeriodEnd(cancel);
    // An empty value takes a key off Stripe's metadata.
    if (!cancel) update.putMetadata(META_AFTER_CANCEL, "").putMetadata(META_REMOVE_CHILDREN, "");
    billing.client().v1().subscriptions().update(plan.subscriptionId(), update.build());
    forget(plan.customerId());
  }

  /** Stripe's customer portal: the card, the invoices. With `cardOnly` it opens straight at changing the card, and comes back to `returnUrl` when that is done. */
  public String portal(int parentId, String returnUrl, boolean cardOnly, Lang lang) throws StripeException {
    String customer = customerOf(parentId, billing.mode());
    if (customer == null) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    com.stripe.param.billingportal.SessionCreateParams.Builder params = com.stripe.param.billingportal.SessionCreateParams.builder()
        .setCustomer(customer)
        // In the cabinet's language; Stripe has no Ukrainian — there it guesses by the browser.
        .setLocale(lang == Lang.EN ? com.stripe.param.billingportal.SessionCreateParams.Locale.EN
            : lang == Lang.PL ? com.stripe.param.billingportal.SessionCreateParams.Locale.PL
            : com.stripe.param.billingportal.SessionCreateParams.Locale.AUTO)
        .setReturnUrl(returnUrl);
    if (cardOnly) {
      params.setFlowData(com.stripe.param.billingportal.SessionCreateParams.FlowData.builder()
          .setType(com.stripe.param.billingportal.SessionCreateParams.FlowData.Type.PAYMENT_METHOD_UPDATE)
          .setAfterCompletion(com.stripe.param.billingportal.SessionCreateParams.FlowData.AfterCompletion.builder()
              .setType(com.stripe.param.billingportal.SessionCreateParams.FlowData.AfterCompletion.Type.REDIRECT)
              .setRedirect(com.stripe.param.billingportal.SessionCreateParams.FlowData.AfterCompletion.Redirect.builder().setReturnUrl(returnUrl).build())
              .build())
          .build());
    }
    return billing.client().v1().billingPortal().sessions().create(params.build()).getUrl();
  }

  /** How many invoices the cabinet lists. */
  private static final long INVOICES_SHOWN = 24;

  /**
   * What the cabinet's «Підписка» shows besides the plan: the cards of the account (their brand, last four digits
   * and expiry — never the number), the one the subscription is paid with marked `isDefault` and listed first, and the
   * latest invoices, newest first, with their pages and PDFs — all Stripe's. `card` is the default card alone;
   * `address` — the billing address on the Stripe customer (the payment's form writes it there), or null.
   */
  public Map<String, Object> details(int parentId) throws StripeException {
    Plan plan = plan(parentId);
    if (plan.customerId() == null) return Json.map(Fields.CARD, null, Fields.CARDS, List.of(), Fields.INVOICES, List.of(), Fields.ADDRESS, null);

    String chosen = defaultCardOf(plan);
    List<PaymentMethod> methods = new ArrayList<>(cardsOf(plan.customerId()));
    methods.sort(Comparator.comparing((PaymentMethod m) -> !m.getId().equals(chosen)).thenComparing(PaymentMethod::getCreated, Comparator.nullsLast(Comparator.reverseOrder())));
    List<Object> cards = new ArrayList<>();
    Object card = null;
    for (PaymentMethod method : methods) {
      Map<String, Object> one = Json.map(
          Fields.ID, method.getId(),
          Fields.BRAND, method.getCard().getBrand(),
          Fields.LAST4, method.getCard().getLast4(),
          Fields.EXP_MONTH, method.getCard().getExpMonth(),
          Fields.EXP_YEAR, method.getCard().getExpYear(),
          Fields.IS_DEFAULT, method.getId().equals(chosen));
      if (method.getId().equals(chosen)) card = one;
      cards.add(one);
    }

    List<Object> invoices = new ArrayList<>();
    for (Invoice invoice : billing.client().v1().invoices().list(InvoiceListParams.builder().setCustomer(plan.customerId()).setLimit(INVOICES_SHOWN).build()).getData()) {
      // A draft is not one yet; an invoice of nothing (Basic, a gift, a trial's start) is no payment to show.
      if ("draft".equals(invoice.getStatus()) || invoice.getTotal() == null || invoice.getTotal() == 0) continue;
      long amount = "paid".equals(invoice.getStatus()) && invoice.getAmountPaid() != null ? invoice.getAmountPaid() : invoice.getTotal();
      invoices.add(Json.map(
          Fields.ID, invoice.getId(),
          Fields.NUMBER, invoice.getNumber(),
          Fields.CREATED, Json.iso(invoice.getCreated() == null ? null : Instant.ofEpochSecond(invoice.getCreated())),
          Fields.AMOUNT, amount,
          Fields.CURRENCY, invoice.getCurrency(),
          Fields.STATUS, invoice.getStatus(),
          Fields.HOSTED_URL, invoice.getHostedInvoiceUrl(),
          Fields.PDF_URL, invoice.getInvoicePdf()));
    }
    Customer customer = billing.client().v1().customers().retrieve(plan.customerId(), CustomerRetrieveParams.builder().build());
    return Json.map(Fields.CARD, card, Fields.CARDS, cards, Fields.INVOICES, invoices, Fields.ADDRESS, addressOf(customer));
  }

  /** The billing address of a customer as the cabinet shows it; null when Stripe has none (no line, no country). */
  private static Map<String, Object> addressOf(Customer customer) {
    com.stripe.model.Address address = customer.getAddress();
    if (address == null || (address.getLine1() == null && address.getCountry() == null)) return null;
    return Json.map(
        Fields.NAME, customer.getName(),
        Fields.LINE1, address.getLine1(),
        Fields.LINE2, address.getLine2(),
        Fields.CITY, address.getCity(),
        Fields.STATE, address.getState(),
        Fields.POSTAL_CODE, address.getPostalCode(),
        Fields.COUNTRY, address.getCountry());
  }

  /** A billing address as the cabinet sends it (Stripe's own Address Element made it); `country` — ISO 3166-1 alpha-2. */
  public record BillingAddress(String name, String line1, String line2, String city, String state, String postalCode, String country) {}

  /**
   * The billing address changed in the cabinet: on the Stripe customer — the next invoices and
   * their tax are made with it — and on each of its cards, whose billing details carry the address too.
   */
  /** False — the account has no Stripe customer yet (no plan chosen): the caller refuses. */
  public boolean setAddress(int parentId, BillingAddress address) throws StripeException {
    Plan plan = plan(parentId);
    if (plan.customerId() == null) return false;
    billing.client().v1().customers().update(plan.customerId(), CustomerUpdateParams.builder()
        .setName(address.name())
        .setAddress(CustomerUpdateParams.Address.builder()
            .setLine1(address.line1())
            .setLine2(address.line2() == null ? "" : address.line2())
            .setCity(address.city() == null ? "" : address.city())
            .setState(address.state() == null ? "" : address.state())
            .setPostalCode(address.postalCode() == null ? "" : address.postalCode())
            .setCountry(address.country())
            .build())
        .build());
    for (PaymentMethod method : cardsOf(plan.customerId())) {
      billing.client().v1().paymentMethods().update(method.getId(), PaymentMethodUpdateParams.builder()
          .setBillingDetails(PaymentMethodUpdateParams.BillingDetails.builder()
              .setName(address.name())
              .setAddress(PaymentMethodUpdateParams.BillingDetails.Address.builder()
                  .setLine1(address.line1())
                  .setLine2(address.line2() == null ? "" : address.line2())
                  .setCity(address.city() == null ? "" : address.city())
                  .setState(address.state() == null ? "" : address.state())
                  .setPostalCode(address.postalCode() == null ? "" : address.postalCode())
                  .setCountry(address.country())
                  .build())
              .build())
          .build());
    }
    forget(plan.customerId());
    return true;
  }

  /** How many cards of an account are read; a family keeps a few at most. */
  private static final long CARDS_READ = 20;

  /** The cards the customer keeps in Stripe. */
  private List<PaymentMethod> cardsOf(String customerId) throws StripeException {
    return billing.client().v1().paymentMethods().list(PaymentMethodListParams.builder()
        .setCustomer(customerId)
        .setType(PaymentMethodListParams.Type.CARD)
        .setLimit(CARDS_READ)
        .build()).getData().stream().filter((method) -> method.getCard() != null).toList();
  }

  /** The id of the card the account pays with: the subscription's own, else the customer's default; null — none. */
  private String defaultCardOf(Plan plan) throws StripeException {
    if (plan.subscriptionId() != null) {
      String own = billing.client().v1().subscriptions().retrieve(plan.subscriptionId()).getDefaultPaymentMethod();
      if (own != null) return own;
    }
    Customer customer = billing.client().v1().customers().retrieve(plan.customerId(), CustomerRetrieveParams.builder().build());
    return customer.getInvoiceSettings() == null ? null : customer.getInvoiceSettings().getDefaultPaymentMethod();
  }

  /** A card of this account's customer, or 404 `card_not_found` — never another customer's. */
  private PaymentMethod ownCard(String customerId, String id) throws StripeException {
    if (id == null || id.isBlank()) throw new HttpError(ApiError.CARD_NOT_FOUND);
    return cardsOf(customerId).stream().filter((method) -> method.getId().equals(id)).findFirst().orElseThrow(() -> new HttpError(ApiError.CARD_NOT_FOUND));
  }

  /**
   * A new card is added in the cabinet with Stripe's own fields: a SetupIntent of the customer (off-session use — the
   * subscription charges it later) whose secret the page confirms. The card number never reaches the API.
   */
  public String setupCard(int parentId) throws StripeException {
    String customer = customerOf(parentId, billing.mode());
    if (customer == null) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    SetupIntent intent = billing.client().v1().setupIntents().create(SetupIntentCreateParams.builder()
        .setCustomer(customer)
        .addPaymentMethodType("card")
        .setUsage(SetupIntentCreateParams.Usage.OFF_SESSION)
        .build());
    return intent.getClientSecret();
  }

  /**
   * The card the subscription — and every invoice of the customer — is paid with from now on. A subscription whose
   * renewal was not paid (`past_due`, `unpaid`) pays its open invoice with it at once, instead of waiting for Stripe's
   * next attempt; a card refused again leaves it as it was (the cabinet still shows the warning).
   */
  public void makeDefaultCard(int parentId, String id) throws StripeException {
    Plan plan = plan(parentId);
    if (plan.customerId() == null) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    String card = ownCard(plan.customerId(), id).getId();
    setDefault(plan, card);
    if (plan.subscriptionId() != null && OVERDUE.contains(plan.status())) payOverdue(plan, card);
    forget(plan.customerId());
  }

  private void payOverdue(Plan plan, String card) throws StripeException {
    Subscription subscription = billing.client().v1().subscriptions().retrieve(plan.subscriptionId(),
        SubscriptionRetrieveParams.builder().addExpand(EXPAND_LATEST_INVOICE).build());
    Invoice invoice = subscription.getLatestInvoiceObject();
    if (invoice == null || !OPEN.equals(invoice.getStatus())) return;
    try {
      billing.client().v1().invoices().pay(invoice.getId(), InvoicePayParams.builder().setPaymentMethod(card).build());
    } catch (CardException err) {
      log.warn("[billing] overdue invoice {} of customer {} refused again: {}", invoice.getId(), plan.customerId(), err.getMessage());
    }
  }

  private void setDefault(Plan plan, String id) throws StripeException {
    billing.client().v1().customers().update(plan.customerId(), CustomerUpdateParams.builder()
        .setInvoiceSettings(CustomerUpdateParams.InvoiceSettings.builder().setDefaultPaymentMethod(id).build())
        .build());
    if (plan.subscriptionId() != null) {
      billing.client().v1().subscriptions().update(plan.subscriptionId(), SubscriptionUpdateParams.builder().setDefaultPaymentMethod(id).build());
    }
  }

  /**
   * A card taken off the account. The last one stays while there is a paid subscription to pay (409 `card_required`);
   * taking off the card it is paid with makes the newest of the others the default first.
   */
  public void removeCard(int parentId, String id) throws StripeException {
    Plan plan = plan(parentId);
    if (plan.customerId() == null) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    PaymentMethod card = ownCard(plan.customerId(), id);
    List<PaymentMethod> others = cardsOf(plan.customerId()).stream().filter((method) -> !method.getId().equals(card.getId())).toList();
    if (others.isEmpty() && plan.access() == Access.FAMILY) throw new HttpError(ApiError.CARD_REQUIRED);
    if (card.getId().equals(defaultCardOf(plan)) && !others.isEmpty()) {
      setDefault(plan, others.stream().max(Comparator.comparing(PaymentMethod::getCreated, Comparator.nullsFirst(Comparator.naturalOrder()))).orElseThrow().getId());
    }
    billing.client().v1().paymentMethods().detach(card.getId());
  }

  // ---------------------------------------------------------------------------
  // An account deleted: its Stripe goes too
  // ---------------------------------------------------------------------------

  /** A subscription or customer of an account as Stripe holds it NOW; `error` — Stripe could not be asked about it. */
  public record StripeThing(String mode, String id, String status, String error) {
    /** Still charging, or still holding the card and the address. */
    public boolean alive() {
      return error == null && !ENDED.contains(status) && !GONE.equals(status) && !DELETED.equals(status);
    }
  }

  /** Stripe has no such object any more (`No such …`). */
  private static final String GONE = "gone";
  private static final String DELETED = "deleted";
  private static final String ACTIVE = "active";
  private static final String KEY_NOT_SET = "stripe_key_not_set";

  /**
   * Ends at once, on both sides of Stripe, every subscription the account still has — called before the account is
   * deleted (by its parent or by the owner), or Stripe would go on charging a family that is no longer here. A side
   * whose key is not set cannot be reached: logged for the owner, and the deletion goes on. Stripe out of reach throws,
   * and the deletion is refused rather than leave a subscription with no account.
   */
  public void cancelAll(int parentId) throws StripeException {
    for (BillingMode mode : BillingMode.values()) {
      String customer = customerOf(parentId, mode);
      if (customer == null) continue;
      if (!billing.configured(mode)) {
        log.error("[billing] account {} is deleted with customer {} on the {} side, whose key is not set: cancel its subscriptions in Stripe", parentId, customer, mode.wire());
        continue;
      }
      for (Subscription subscription : billing.client(mode).v1().subscriptions().list(SubscriptionListParams.builder().setCustomer(customer).setLimit(SUBSCRIPTIONS_READ).build()).getData()) {
        if (ENDED.contains(subscription.getStatus())) continue;
        try {
          billing.client(mode).v1().subscriptions().cancel(subscription.getId());
          log.info("[billing] subscription {} of deleted account {} cancelled", subscription.getId(), parentId);
        } catch (InvalidRequestException err) {
          log.warn("[billing] subscription {} of account {} not cancelled: {}", subscription.getId(), parentId, err.getMessage());
        }
      }
      forget(customer);
    }
  }

  /** The account's subscriptions on both sides of Stripe, each asked of Stripe itself (an erasure's step shows them). */
  public List<StripeThing> subscriptionsOf(int parentId) {
    List<StripeThing> found = new ArrayList<>();
    for (BillingMode mode : BillingMode.values()) {
      String customer = customerOf(parentId, mode);
      if (customer == null) continue;
      if (!billing.configured(mode)) {
        found.add(new StripeThing(mode.wire(), customer, null, KEY_NOT_SET));
        continue;
      }
      try {
        for (Subscription subscription : billing.client(mode).v1().subscriptions().list(SubscriptionListParams.builder().setCustomer(customer).setLimit(SUBSCRIPTIONS_READ).build()).getData()) {
          found.add(new StripeThing(mode.wire(), subscription.getId(), subscription.getStatus(), null));
        }
      } catch (InvalidRequestException err) {
        // The customer is gone: so are its subscriptions.
      } catch (StripeException err) {
        found.add(new StripeThing(mode.wire(), customer, null, err.getMessage()));
      }
    }
    return found;
  }

  /** The account's customers on both sides of Stripe, each asked of Stripe itself. */
  public List<StripeThing> customersOf(int parentId) {
    List<StripeThing> found = new ArrayList<>();
    for (BillingMode mode : BillingMode.values()) {
      String id = customerOf(parentId, mode);
      if (id == null) continue;
      if (!billing.configured(mode)) {
        found.add(new StripeThing(mode.wire(), id, null, KEY_NOT_SET));
        continue;
      }
      try {
        Customer customer = billing.client(mode).v1().customers().retrieve(id, CustomerRetrieveParams.builder().build());
        found.add(new StripeThing(mode.wire(), id, Boolean.TRUE.equals(customer.getDeleted()) ? DELETED : ACTIVE, null));
      } catch (InvalidRequestException err) {
        found.add(new StripeThing(mode.wire(), id, GONE, null));
      } catch (StripeException err) {
        found.add(new StripeThing(mode.wire(), id, null, err.getMessage()));
      }
    }
    return found;
  }

  /**
   * An account is deleted: its Stripe customers go too, on each side of Stripe (the card, the address, the name).
   * Stripe keeps the invoices of a deleted customer — tax law asks for them. Answers how many customers were deleted;
   * a customer gone already counts as none.
   */
  public int deleteCustomers(int parentId) throws StripeException {
    int deleted = 0;
    for (BillingMode mode : BillingMode.values()) {
      String id = customerOf(parentId, mode);
      if (id == null) continue;
      if (!billing.configured(mode)) {
        log.error("[billing] account {} is deleted with customer {} on the {} side, whose key is not set: delete it in Stripe", parentId, id, mode.wire());
        continue;
      }
      try {
        billing.client(mode).v1().customers().delete(id);
        log.info("[billing] customer {} of deleted account {} deleted", id, parentId);
        deleted++;
      } catch (InvalidRequestException err) {
        log.warn("[billing] customer {} of account {} not deleted: {}", id, parentId, err.getMessage());
      }
      forget(id);
    }
    return deleted;
  }

  // ---------------------------------------------------------------------------
  // The owner's side
  // ---------------------------------------------------------------------------

  /**
   * Every customer and every subscription not ended of a side of Stripe, read at once for the admin page and kept a
   * minute. The ended ones are left out: they only pile up (the sandbox's tests, every cancellation) and give nothing.
   */
  private record Directory(Map<String, Customer> customers, Map<String, List<Subscription>> subscriptions, long at) {}

  private final Map<BillingMode, Directory> directories = new ConcurrentHashMap<>();

  private Directory directory(BillingMode mode) throws StripeException {
    Directory kept = directories.get(mode);
    if (kept != null && System.currentTimeMillis() - kept.at() < DIRECTORY_TTL_MS) return kept;
    Map<String, Customer> customers = new HashMap<>();
    for (Customer customer : billing.client(mode).v1().customers().list(CustomerListParams.builder().setLimit(PAGE).build()).autoPagingIterable()) {
      customers.put(customer.getId(), customer);
    }
    Map<String, List<Subscription>> subscriptions = new HashMap<>();
    for (Subscription subscription : billing.client(mode).v1().subscriptions().list(SubscriptionListParams.builder()
        .setLimit(PAGE).addExpand(EXPAND_DISCOUNT_COUPON).addExpand(EXPAND_DISCOUNT_CODE).build()).autoPagingIterable()) {
      subscriptions.computeIfAbsent(subscription.getCustomer(), (id) -> new ArrayList<>()).add(subscription);
    }
    Directory read = new Directory(customers, subscriptions, System.currentTimeMillis());
    directories.put(mode, read);
    return read;
  }

  /** Customers known to have had a subscription — once true it stays so. */
  private final Set<String> knownToHaveHad = ConcurrentHashMap.newKeySet();

  /** Whether a customer with no subscription now had one before (then it is on the free plan, not yet to choose). */
  private boolean hadOne(BillingMode mode, String customerId) throws StripeException {
    String key = key(mode, customerId);
    if (knownToHaveHad.contains(key)) return true;
    boolean had = !billing.client(mode).v1().subscriptions().list(SubscriptionListParams.builder()
        .setCustomer(customerId).setStatus(SubscriptionListParams.Status.ALL).setLimit(1L).build()).getData().isEmpty();
    if (had) knownToHaveHad.add(key);
    return had;
  }

  /**
   * Every account's plan on the chosen side of Stripe for the admin page, by parent id — and the codes it came with
   * (the customer's metadata). Stripe out of reach: nothing (the page says no plan).
   */
  public Map<Integer, Map<String, Object>> adminViews() {
    Map<Integer, Map<String, Object>> out = new HashMap<>();
    BillingMode mode = billing.mode();
    if (!billing.configured(mode)) return out;
    try {
      Directory directory = directory(mode);
      Catalog.View view = billing.catalog(mode);
      for (Parent parent : tx.execute((status) -> parents.findAll())) {
        String customerId = customerOf(parent, mode);
        if (customerId == null) continue;
        List<Subscription> current = directory.subscriptions().getOrDefault(customerId, List.of());
        Plan plan = current.isEmpty() ? Plan.none(mode, customerId, hadOne(mode, customerId)) : planOf(mode, customerId, current, view);
        Customer customer = directory.customers().get(customerId);
        Map<String, String> meta = customer == null || customer.getMetadata() == null ? Map.of() : customer.getMetadata();
        out.put(parent.getId(), Json.map(
            Fields.ACCESS, plan.access().wire(),
            Fields.STATUS, plan.status(),
            Fields.PERIOD, plan.period(),
            Fields.CHILDREN, plan.access() == Access.MAX ? null : plan.children(),
            Fields.PERIOD_END, Json.iso(plan.periodEnd()),
            Fields.TRIAL_END, Json.iso(plan.trialEnd()),
            Fields.CANCEL_AT_PERIOD_END, plan.cancelAtPeriodEnd(),
            Fields.GIFT, plan.gift() == null ? null : plan.gift().wire(),
            Fields.GIFT_CODE, plan.giftCode(),
            Fields.GIFT_UNTIL, Json.iso(plan.giftUntil()),
            Fields.OFFER, meta.get(META_SIGNUP_OFFER),
            Fields.PROMO_CODE, meta.get(META_SIGNUP_PROMO),
            Fields.STRIPE_CUSTOMER_ID, customerId));
      }
    } catch (StripeException err) {
      log.error("[billing] the admin's plans not read from Stripe ({}): {}", mode.wire(), err.getMessage());
    }
    return out;
  }

  /**
   * How many subscriptions charge money on a side of Stripe (Family in trial, paid or retried, and not a gift) —
   * Stripe goes on charging them whatever the paid mode, and whichever side the owner chose. -1 — Stripe not asked.
   */
  public long chargingSubscriptions(BillingMode mode) {
    if (!billing.configured(mode)) return 0;
    try {
      Directory directory = directory(mode);
      Catalog.View view = billing.catalog(mode);
      return directory.subscriptions().entrySet().stream()
          .map((entry) -> planOf(mode, entry.getKey(), entry.getValue(), view))
          .filter(Plan::paying)
          .count();
    } catch (StripeException err) {
      log.error("[billing] subscriptions not counted ({}): {}", mode.wire(), err.getMessage());
      return -1;
    }
  }

  /** The account's page in Stripe's dashboard on the chosen side (`Consoles.stripeCustomer`); null — no customer there. */
  public String stripeDashboardPage(int parentId) {
    BillingMode mode = billing.mode();
    String customer = customerOf(parentId, mode);
    return customer == null ? null : Consoles.stripeCustomer(billing.accountId(mode), mode == BillingMode.TEST, customer);
  }

  /**
   * One founder's Family for nothing — a subscription with `FOUNDER_100_FOREVER` in the region of their country,
   * yearly, the children the plan includes; the Basic it replaces ends. Nothing when the account has Family already.
   * Answers whether it was given.
   */
  public boolean grantFounder(int parentId) {
    BillingMode mode = billing.mode();
    Parent parent = tx.execute((status) -> parents.findById(parentId).orElse(null));
    if (parent == null || !billing.configured(mode)) return false;
    try {
      if (read(parentId).held()) return false;
      Catalog.View view = billing.catalog(mode);
      String planId = Catalog.paidPlanId(view);
      Catalog.OrderResult result = planId == null ? null : Catalog.order(view, planId, regionOf(view, parent.getCountry()), BillingPeriod.YEAR, Catalog.childrenIncluded(view, planId));
      if (result == null || result.order() == null) return false;
      Lang lang = Wire.of(Lang.class, parent.getLang());
      if (lang == null) lang = Lang.FALLBACK;
      String customer = ensureCustomer(parentId, parent.getEmail(), lang, mode);
      Subscription made = billing.client(mode).v1().subscriptions().create(SubscriptionCreateParams.builder()
          .setCustomer(customer)
          .addItem(SubscriptionCreateParams.Item.builder().setPrice(result.order().planPriceId()).setQuantity(1L).build())
          .addDiscount(SubscriptionCreateParams.Discount.builder().setCoupon(FOUNDER_COUPON).build())
          .putMetadata(META_PARENT, String.valueOf(parentId))
          .putMetadata(BillingService.META_LANG, lang.wire())
          .build());
      endOthers(mode, customer, made.getId());
      return true;
    } catch (StripeException err) {
      log.error("[billing] founder's Family not given to account {}: {}", parentId, err.getMessage());
      return false;
    }
  }

  /** On a subscription the owner set from the admin panel — a founder put on the free plan is not made a founder again. */
  static final String META_SET_BY = "set_by";
  private static final String OWNER = "owner";

  /** How changing an account's plan from the admin panel ended. */
  public enum PlanSet { SET, NOTICE_REQUIRED, NO_ACCOUNT, NO_PLAN }

  /**
   * The owner puts an account on the free plan or on Max. A family that pays is left alone until the owner says it was
   * told (`told`); then the free plan begins when its period ends, Max at once (what is left goes to its balance). Basic and Family are bought by the family itself.
   */
  public PlanSet setPlan(int parentId, PlanTier tier, boolean told) throws StripeException {
    if (tier != PlanTier.FREE && tier != PlanTier.MAX) return PlanSet.NO_PLAN;
    Parent parent = tx.execute((status) -> parents.findById(parentId).orElse(null));
    if (parent == null) return PlanSet.NO_ACCOUNT;
    Plan plan = read(parentId);
    if (plan.paying() && !told) return PlanSet.NOTICE_REQUIRED;
    // Down to the free plan as the family itself would go: with the end of the period paid for, nothing deleted.
    if (plan.paying() && tier == PlanTier.FREE) {
      if (!plan.cancelAtPeriodEnd()) cancelAtPeriodEnd(parentId, null, null, AfterCancel.FREE, List.of());
      return PlanSet.SET;
    }
    if (plan.access().tier() == tier && plan.subscriptionId() != null) return PlanSet.SET;
    Lang lang = Wire.of(Lang.class, parent.getLang());
    Subscription made = makeZero(parentId, parent.getEmail(), parent.getCountry(), lang == null ? Lang.FALLBACK : lang, tier, Map.of(META_SET_BY, OWNER));
    if (made == null) return PlanSet.NO_PLAN;
    endOthers(billing.mode(), made.getCustomer(), made.getId());
    log.info("[billing] the owner put account {} on {} ({})", parentId, tier.wire(), made.getId());
    return PlanSet.SET;
  }

  /** How many months the owner may give at once. */
  private static final Set<Integer> GIFT_MONTHS = Set.of(1, 2);

  /**
   * The owner gives 1 or 2 free months of the plan the account pays for: they come after the time already paid for (or
   * after its trial), and the next payment is that much later. A trial's end moved by Stripe — nothing is charged or
   * prorated, the plan, the children and the discounts stay. Refused: no paid plan, one that ends or moves down, a
   * renewal not paid, free months not over yet.
   */
  public void giveMonths(int parentId, int months) throws StripeException {
    if (!GIFT_MONTHS.contains(months)) throw new HttpError(ApiError.INVALID_GIFT);
    if (!Boolean.TRUE.equals(tx.execute((status) -> parents.existsById(parentId)))) throw new HttpError(ApiError.PARENT_NOT_FOUND);
    BillingMode mode = billing.mode();
    // Asked anew: the dates kept in memory may be of before a payment.
    forget(customerOf(parentId, mode));
    Plan plan = read(parentId);
    // An unpaid renewal Stripe has given up on reads as the free plan already.
    if (plan.status() != null && OVERDUE.contains(plan.status())) throw new HttpError(ApiError.GIFT_NOT_PAID);
    if (!plan.paying() || plan.subscriptionId() == null) throw new HttpError(ApiError.GIFT_NO_PLAN);
    if (plan.cancelAtPeriodEnd() || plan.next() != null) throw new HttpError(ApiError.GIFT_PLAN_ENDS);
    if (plan.gift() == GiftSource.FREE_MONTHS) throw new HttpError(ApiError.GIFT_ALREADY);
    Instant from = TRIALING.equals(plan.status()) && plan.trialEnd() != null ? plan.trialEnd() : plan.periodEnd();
    if (from == null) throw new HttpError(ApiError.GIFT_NO_PLAN);
    Instant until = from.atZone(java.time.ZoneOffset.UTC).plusMonths(months).toInstant();
    billing.client(mode).v1().subscriptions().update(plan.subscriptionId(), SubscriptionUpdateParams.builder()
        .setTrialEnd(until.getEpochSecond())
        .setProrationBehavior(SubscriptionUpdateParams.ProrationBehavior.NONE)
        .putMetadata(META_FREE_MONTHS, String.valueOf(months))
        .putMetadata(META_FREE_FROM, from.toString())
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .build());
    forget(plan.customerId());
    log.info("[billing] the owner gave account {} {} free month(s) of {}: paid next on {}", parentId, months, plan.access().wire(), until);
  }

  // ---------------------------------------------------------------------------
  // What Stripe tells (webhooks)
  // ---------------------------------------------------------------------------

  /** A checkout was completed: the customer is the account's, and the Basic subscription Family replaces ends. */
  public void checkoutCompleted(Session session) throws StripeException {
    Integer parentId = whole(session.getClientReferenceId());
    if (parentId == null || session.getSubscription() == null || session.getCustomer() == null) return;
    BillingMode mode = BillingMode.ofLivemode(session.getLivemode());
    if (customerOf(parentId, mode) == null && Boolean.TRUE.equals(tx.execute((status) -> parents.existsById(parentId)))) keepCustomer(parentId, mode, session.getCustomer());
    endOthers(mode, session.getCustomer(), session.getSubscription());
  }

  /** A subscription was made, changed or ended: what was kept of its customer is dropped, and Stripe is asked anew. */
  public void sync(Subscription subscription) {
    forget(subscription.getCustomer());
  }

  private static Integer whole(String text) {
    try {
      return text == null ? null : Integer.valueOf(text.strip());
    } catch (NumberFormatException err) {
      return null;
    }
  }
}
