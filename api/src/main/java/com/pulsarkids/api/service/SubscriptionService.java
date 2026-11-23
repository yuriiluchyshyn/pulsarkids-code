package com.pulsarkids.api.service;

import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.service.MailSender;
import com.pulsarkids.api.core.Billing;
import com.pulsarkids.api.core.Catalog;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Mail;
import com.pulsarkids.api.core.Plans;
import com.pulsarkids.api.core.ScreenTime;
import com.pulsarkids.api.data.entity.BillingAccount;
import com.pulsarkids.api.data.entity.Offer;
import com.pulsarkids.api.data.entity.Parent;
import com.pulsarkids.api.data.repo.BillingAccountRepository;
import com.pulsarkids.api.data.repo.ChildRepository;
import com.pulsarkids.api.data.repo.OfferRepository;
import com.pulsarkids.api.data.repo.ParentRepository;
import com.pulsarkids.api.model.Access;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.BillingMode;
import com.pulsarkids.api.model.BillingPeriod;
import com.pulsarkids.api.model.Defaults;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.GiftSource;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.PlanChoice;
import com.pulsarkids.api.model.PlanKind;
import com.pulsarkids.api.model.Text;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.web.HttpError;
import com.stripe.exception.CardException;
import com.stripe.exception.StripeException;
import com.stripe.model.Coupon;
import com.stripe.model.Customer;
import com.stripe.model.Invoice;
import com.stripe.model.InvoiceLineItem;
import com.stripe.model.PaymentMethod;
import com.stripe.model.PromotionCode;
import com.stripe.model.SetupIntent;
import com.stripe.model.Subscription;
import com.stripe.model.SubscriptionItem;
import com.stripe.model.checkout.Session;
import com.stripe.param.CustomerCreateParams;
import com.stripe.param.CustomerRetrieveParams;
import com.stripe.param.CustomerUpdateParams;
import com.stripe.param.InvoiceCreatePreviewParams;
import com.stripe.param.InvoiceListParams;
import com.stripe.param.PaymentMethodListParams;
import com.stripe.param.SetupIntentCreateParams;
import com.stripe.param.PromotionCodeListParams;
import com.stripe.param.PromotionCodeRetrieveParams;
import com.stripe.param.SubscriptionUpdateParams;
import com.stripe.param.checkout.SessionCreateParams;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.format.FormatStyle;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The plan of each account (billing spec §1.1, §3, §6): what the parent
 * chose, the Stripe subscription that pays for Family (kept in step by Stripe's
 * webhooks), and Family as a gift — from the admin panel, or from a promotion
 * code whose coupon is 100 % off for ever (no payment form at all; taken back
 * as soon as the code or its coupon stops being valid in Stripe).
 *
 * Stripe does the money: trials, invoices, retries, prorations. Here only the
 * state is kept, and the requests a parent makes are passed on.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SubscriptionService {
  /** How long a promotion code's answer «still a gift» is trusted. */
  private static final long GIFT_CHECK_TTL_MS = 5 * 60_000;
  private static final String META_PARENT = "parent_id";
  private static final String EXPAND_PROMO_COUPON = "promotion.coupon";
  private static final String EXPAND_LIST_PROMO_COUPON = "data.promotion.coupon";
  private static final String INTEGRATION = "pulsar_family_";
  private static final String EXPAND_LATEST_INVOICE = "latest_invoice";
  /** How long the moment a quote was worked out at may be used for the charge. */
  private static final long PRORATION_DATE_TTL_SECONDS = 30 * 60;

  private final BillingAccountRepository accounts;
  private final ParentRepository parents;
  private final ChildRepository childProfiles;
  private final OfferRepository offers;
  private final BillingService billing;
  private final MarketingService marketing;
  private final SchemaService schema;
  private final Messages messages;
  private final TransactionTemplate tx;
  private final MailSender mailer;

  private record GiftCheck(boolean valid, long at) {}

  private final Map<String, GiftCheck> giftChecks = new ConcurrentHashMap<>();

  // ---------------------------------------------------------------------------
  // What an account has
  // ---------------------------------------------------------------------------

  /** The account's row on the side of Stripe the families pay through now. */
  private BillingAccount load(int parentId) {
    return load(parentId, billing.mode());
  }

  private BillingAccount load(int parentId, BillingMode mode) {
    schema.ensure();
    return tx.execute((status) -> {
      accounts.insertIfAbsent(parentId, mode.wire());
      BillingAccount account = accounts.findById(new BillingAccount.Key(parentId, mode.wire())).orElseThrow();
      // A lifetime VIP keeps Family as a gift on every side of Stripe, whatever happened to the row.
      Parent parent = parents.findById(parentId).orElse(null);
      if (parent != null && parent.isLifetimeVip() && Plans.giftSource(account.getGift()) != GiftSource.VIP) {
        applyVip(account, parent.getVipPromoId(), null);
        account.setUpdatedAt(Instant.now());
        account = accounts.save(account);
      }
      return account;
    });
  }

  private static void applyVip(BillingAccount account, Integer promoId, String code) {
    clearGift(account);
    account.setGift(Plans.gift(GiftSource.VIP, promoId == null ? null : String.valueOf(promoId)));
    account.setGiftCode(code);
  }

  /**
   * A lifetime VIP promo code was redeemed (`promo/PromoService`): Family becomes a gift for ever on both sides of
   * Stripe — no paywall, no limits, nothing to pay — whatever the paid mode (it shows once paying is switched on).
   */
  public void grantVip(int parentId, int promoId, String code) {
    for (BillingMode mode : BillingMode.values()) {
      BillingAccount account = load(parentId, mode);
      applyVip(account, promoId, code);
      save(account);
    }
  }

  /** The side of Stripe an object of it belongs to. */
  private static BillingMode modeOf(Boolean livemode) {
    return Boolean.TRUE.equals(livemode) ? BillingMode.LIVE : BillingMode.TEST;
  }

  private BillingAccount save(BillingAccount account) {
    account.setUpdatedAt(Instant.now());
    return tx.execute((status) -> accounts.save(account));
  }

  /** What an account has now, a gift of a code taken back in Stripe dropped on the way. */
  public Access accessOf(int parentId) {
    BillingAccount account = load(parentId);
    dropTakenBackGift(account);
    return Plans.accessOf(account.getPlan(), account.getStatus(), account.getGift());
  }

  /**
   * How many child profiles the account may have, or null for no limit. With the
   * paid mode off there is none, and a gift has none ("no limits"); with no plan
   * chosen, or the free plan, it is one; with Family it is the places in the plan
   * (the children its package includes plus those paid for). If Stripe cannot say
   * what a package includes, Family is not held to a number it cannot be told.
   */
  public Integer childLimit(int parentId) {
    return allowanceOf(parentId).children();
  }

  /**
   * What an account's plan lets it do. No plan chosen and the free plan are the
   * same: one child, no family goals of the parents' own, no setting of the screen
   * time (the plan's `dailyMinutes` a day, with the default session and break).
   * Family sets goals and screen time and has as many children as the plan has
   * places; a gift has no limits; with the paid mode off nothing is limited.
   *
   * @param children   child profiles allowed; null — any number
   * @param goals      the parents may set goals for the path
   * @param screenTime the parents may set the screen time (and top the tank up)
   * @param dailyMinutes the day's play when they may not
   */
  public record Allowance(Integer children, boolean goals, boolean screenTime, int dailyMinutes) {
    static final Allowance UNLIMITED = new Allowance(null, true, true, 0);

    /** The limits a child plays by: the parents' own, or — where they may not set them — the plan's. */
    public ScreenTime.Limits limits(ScreenTime.Limits own) {
      return screenTime ? own : new ScreenTime.Limits(Math.min(Defaults.SESSION_MINUTES, dailyMinutes), Defaults.COOLDOWN_MINUTES, dailyMinutes);
    }
  }

  public Allowance allowanceOf(int parentId) {
    if (!marketing.paidModeOn()) return Allowance.UNLIMITED;
    // Only read here (this runs inside read-only loads too): no row yet is an account that never chose.
    BillingAccount account = tx.execute((status) -> accounts.findById(new BillingAccount.Key(parentId, billing.mode().wire())).orElse(null));
    String gift = account == null ? null : account.getGift();
    // A gift of a promotion code taken back in Stripe, or of an offer whose months are over, no longer counts
    // (the row itself is cleaned up by `stateOf`).
    if (gift != null && Plans.giftEnded(account.getGiftUntil(), Instant.now())) gift = null;
    if (gift != null && Plans.giftSource(gift) == GiftSource.PROMO) {
      String codeId = Plans.giftCodeId(gift);
      if (codeId == null || !giftStillValid(codeId)) gift = null;
    }
    Access access = account == null ? Access.NONE : Plans.accessOf(account.getPlan(), account.getStatus(), gift);
    // A lifetime VIP with no row on this side yet is Family all the same.
    if (account == null && Boolean.TRUE.equals(tx.execute((status) -> parents.findById(parentId).map(Parent::isLifetimeVip).orElse(false)))) return Allowance.UNLIMITED;
    return switch (access) {
      case NONE, FREE -> new Allowance(1, false, false, freeDailyMinutes());
      // A gift of an offer has the offer's children; the owner's own gift (and an old code's) has no limits.
      case GIFT -> new Allowance(account.getGiftChildren(), true, true, 0);
      case FAMILY -> {
        Integer places = account.getChildren();
        if (places == null && account.getPlanId() != null) {
          try {
            places = Catalog.childrenIncluded(billing.catalog(), account.getPlanId());
          } catch (StripeException err) {
            // Stripe out of reach: Family is not held to a number it cannot be told.
            log.error("[billing] places of the plan not read for account {}: {}", parentId, err.getMessage());
          }
        }
        yield new Allowance(places, true, true, 0);
      }
    };
  }

  /**
   * Whether there are more child profiles than the plan has room for — after a
   * switch to Basic, a subscription that ended, a change the owner made. Then
   * the children's accounts are paused until the parents add places in a plan or
   * remove the children that do not fit.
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
        Fields.OPEN_CLOCK, !allowance.screenTime());
  }

  /** A day's play on the free plan: Stripe's `daily_minutes`, else the default. */
  private int freeDailyMinutes() {
    if (!billing.configured()) return Defaults.FREE_DAILY_MINUTES;
    try {
      return Catalog.dailyMinutes(billing.catalog(), Defaults.FREE_DAILY_MINUTES);
    } catch (StripeException err) {
      return Defaults.FREE_DAILY_MINUTES;
    }
  }

  /**
   * What the parent's game and cabinet are told: whether the paid mode is on,
   * what the account has, whether it must choose a plan now, and its plan.
   */
  public Map<String, Object> stateOf(int parentId) {
    // The paid mode off: nothing of paying exists for the clients — no plan, no gift, nothing to choose.
    if (!marketing.paidModeOn()) return Json.map(Fields.PAID_MODE, false, Fields.ACCESS, Access.NONE.wire(), Fields.MUST_CHOOSE, false, Fields.PLAN, null, Fields.GIFT, null);
    BillingAccount account = load(parentId);
    dropTakenBackGift(account);
    Access access = Plans.accessOf(account.getPlan(), account.getStatus(), account.getGift());
    int logins = tx.execute((status) -> parents.findById(parentId).map(Parent::getLogins).orElse(0));
    boolean paidMode = true;
    return Json.map(
        Fields.PAID_MODE, paidMode,
        // Stripe.js's key of the side the owner chose — the page loads it ahead of a payment.
        Fields.PUBLISHABLE_KEY, billing.publishableKey(),
        Fields.ACCESS, access.wire(),
        Fields.MUST_CHOOSE, Plans.mustChoose(paidMode, access, logins),
        Fields.PLAN, account.getStripeSubscriptionId() == null ? null : Json.map(
            Fields.PLAN_ID, account.getPlanId(),
            Fields.PERIOD, account.getPeriod(),
            Fields.REGION, account.getRegion(),
            Fields.CHILDREN, account.getChildren(),
            Fields.STATUS, account.getStatus(),
            Fields.TRIAL_END, Json.iso(account.getTrialEnd()),
            Fields.PERIOD_END, Json.iso(account.getPeriodEnd()),
            Fields.CANCEL_AT_PERIOD_END, account.isCancelAtPeriodEnd()),
        Fields.GIFT, account.getGift() == null ? null : Json.map(
            Fields.SOURCE, Plans.giftSource(account.getGift()) == null ? null : Plans.giftSource(account.getGift()).wire(),
            Fields.CODE, account.getGiftCode(),
            Fields.CHILDREN, account.getGiftChildren(),
            Fields.UNTIL, Json.iso(account.getGiftUntil())));
  }

  /**
   * A gift that came with a promotion code lasts while the code and its coupon are valid in Stripe — the owner takes
   * it back there — and, for an offer of some months, until those months are over.
   */
  private void dropTakenBackGift(BillingAccount account) {
    if (Plans.giftSource(account.getGift()) != GiftSource.PROMO) return;
    String codeId = Plans.giftCodeId(account.getGift());
    if (codeId != null && giftStillValid(codeId) && !Plans.giftEnded(account.getGiftUntil(), Instant.now())) return;
    log.info("[billing] gift of code {} taken back from account {}", account.getGiftCode(), account.getParentId());
    clearGift(account);
    save(account);
  }

  private static void clearGift(BillingAccount account) {
    account.setGift(null);
    account.setGiftCode(null);
    account.setGiftChildren(null);
    account.setGiftUntil(null);
  }

  private boolean giftStillValid(String promotionCodeId) {
    GiftCheck kept = giftChecks.get(promotionCodeId);
    if (kept != null && System.currentTimeMillis() - kept.at() < GIFT_CHECK_TTL_MS) return kept.valid();
    boolean valid;
    try {
      PromotionCode code = billing.client().v1().promotionCodes().retrieve(promotionCodeId, PromotionCodeRetrieveParams.builder().addExpand(EXPAND_PROMO_COUPON).build());
      valid = givesForever(code);
    } catch (StripeException err) {
      // Stripe out of reach: the gift stays rather than a family losing it by an outage.
      log.error("[billing] promotion code {} not checked: {}", promotionCodeId, err.getMessage());
      return true;
    }
    giftChecks.put(promotionCodeId, new GiftCheck(valid, System.currentTimeMillis()));
    return valid;
  }

  private static Coupon couponOf(PromotionCode code) {
    return code.getPromotion() == null ? null : code.getPromotion().getCouponObject();
  }

  private static boolean usable(PromotionCode code) {
    Coupon coupon = couponOf(code);
    return Boolean.TRUE.equals(code.getActive()) && coupon != null && Boolean.TRUE.equals(coupon.getValid());
  }

  /** Whether a gift of this code still stands: an offer's gift — while its 100 % code is usable; an old one — while it is 100 % for ever. */
  private boolean givesForever(PromotionCode code) {
    if (!usable(code)) return false;
    Coupon coupon = couponOf(code);
    boolean offered = tx.execute((status) -> offers.existsById(code.getId()));
    return offered ? Plans.fullDiscount(coupon.getPercentOff()) : Plans.freeForever(coupon.getPercentOff(), coupon.getDuration());
  }

  /** The owner's offer of a code a link carried, or null — a code typed by hand, or one the owner made no offer of. */
  public Offer offerOf(String promo) {
    if (promo == null || promo.isBlank()) return null;
    schema.ensure();
    return tx.execute((status) -> offers.findByCode(promo.strip(), billing.mode().wire()).orElse(null));
  }

  // ---------------------------------------------------------------------------
  // What a parent does
  // ---------------------------------------------------------------------------

  /** The parent chose the free plan. Not over a paid Family — that is cancelled through `setCancel`. */
  public void chooseFree(int parentId) {
    BillingAccount account = load(parentId);
    if (Plans.accessOf(account.getPlan(), account.getStatus(), account.getGift()) == Access.FAMILY) throw new HttpError(ApiError.ALREADY_PAID);
    account.setPlan(PlanChoice.FREE.wire());
    account.setChosenAt(Instant.now());
    save(account);
  }

  /** What a checkout began with: Stripe's session for the page, or — for a code that is free for ever — a gift and no payment at all. */
  public record Begun(String sessionId, String clientSecret, boolean gift) {}

  /**
   * Begins paying for Family: Stripe's Checkout in `elements` mode — the page
   * draws the summary itself and mounts Stripe's address and card fields beside it.
   * `promo` — a code from the link the parent came by: applied if Stripe has it
   * active, refused neutrally otherwise (`offer_inactive`, spec §3.5). A code
   * of a coupon 100 % off makes Family a gift with no checkout — for as long as
   * the coupon lasts, with the offer's children — unless the owner's offer of it
   * asks for a card (`/admin/offers`): then it goes through the payment form like
   * any other, and nothing is charged while the discount lasts. A 100 % code with
   * no offer of the owner's is a gift only when it is for ever (as before offers).
   */
  public Begun checkout(int parentId, String email, Catalog.Order order, String promo, Lang lang, String returnUrl) throws StripeException {
    BillingAccount account = load(parentId);
    if (Plans.accessOf(account.getPlan(), account.getStatus(), account.getGift()) == Access.FAMILY) throw new HttpError(ApiError.ALREADY_PAID);

    String promotionCodeId = null;
    boolean fullDiscount = false;
    if (promo != null && !promo.isBlank()) {
      PromotionCode code = billing.client().v1().promotionCodes().list(PromotionCodeListParams.builder().setCode(promo.strip()).setActive(true).setLimit(1L).addExpand(EXPAND_LIST_PROMO_COUPON).build())
          .getData().stream().findFirst().orElse(null);
      Coupon coupon = code == null ? null : couponOf(code);
      if (code == null || coupon == null || !Boolean.TRUE.equals(coupon.getValid())) throw new HttpError(ApiError.OFFER_INACTIVE);
      Offer offer = tx.execute((status) -> offers.findById(code.getId()).orElse(null));
      Instant now = Instant.now();
      Instant giftEnd = null;
      if (offer != null) {
        if (Plans.fullDiscount(coupon.getPercentOff()) && !offer.isCardRequired()) giftEnd = Plans.giftEnd(coupon.getDuration(), coupon.getDurationInMonths(), now);
      } else if (Plans.freeForever(coupon.getPercentOff(), coupon.getDuration())) {
        giftEnd = Instant.MAX;
      }
      if (giftEnd != null) {
        account.setGift(Plans.gift(GiftSource.PROMO, code.getId()));
        account.setGiftCode(code.getCode());
        account.setGiftChildren(offer == null ? null : offer.getChildren());
        account.setGiftUntil(giftEnd == Instant.MAX ? null : giftEnd);
        save(account);
        giftChecks.put(code.getId(), new GiftCheck(true, System.currentTimeMillis()));
        return new Begun(null, null, true);
      }
      promotionCodeId = code.getId();
      fullDiscount = Plans.fullDiscount(coupon.getPercentOff());
    }

    // One Stripe customer per account, made with the parent's address: the invoices go there.
    if (account.getStripeCustomerId() == null) {
      Customer customer = billing.client().v1().customers().create(CustomerCreateParams.builder()
          .setEmail(email)
          .addPreferredLocale(lang.wire())
          .putMetadata(META_PARENT, String.valueOf(parentId))
          .build());
      account.setStripeCustomerId(customer.getId());
      save(account);
    }

    SessionCreateParams.Builder params = SessionCreateParams.builder()
        .setMode(SessionCreateParams.Mode.SUBSCRIPTION)
        .setUiMode(SessionCreateParams.UiMode.ELEMENTS)
        .setReturnUrl(returnUrl)
        .setCustomer(account.getStripeCustomerId())
        .setCustomerUpdate(SessionCreateParams.CustomerUpdate.builder().setAddress(SessionCreateParams.CustomerUpdate.Address.AUTO).setName(SessionCreateParams.CustomerUpdate.Name.AUTO).build())
        .setClientReferenceId(String.valueOf(parentId))
        .setBillingAddressCollection(SessionCreateParams.BillingAddressCollection.REQUIRED)
        // A card only — Apple Pay and Google Pay come with it as its wallets; no Link and its «optional» sign-up block.
        .addPaymentMethodType(SessionCreateParams.PaymentMethodType.CARD)
        // Even when nothing is due — a code of 100 % — the card is taken: it pays once the discount is over.
        .setPaymentMethodCollection(SessionCreateParams.PaymentMethodCollection.ALWAYS)
        .setAutomaticTax(SessionCreateParams.AutomaticTax.builder().setEnabled(billing.taxReady()).build())
        .setIntegrationIdentifier(INTEGRATION + BillingService.randomLetters(8))
        .addLineItem(SessionCreateParams.LineItem.builder().setPrice(order.planPriceId()).setQuantity(1L).build())
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .putMetadata(BillingService.META_LANG, lang.wire());
    if (order.extraChildren() > 0) params.addLineItem(SessionCreateParams.LineItem.builder().setPrice(order.extraPriceId()).setQuantity((long) order.extraChildren()).build());
    // Stripe takes one of the two: a code given already, or a field to type one into.
    if (promotionCodeId != null) params.addDiscount(SessionCreateParams.Discount.builder().setPromotionCode(promotionCodeId).build());
    else params.setAllowPromotionCodes(true);
    SessionCreateParams.SubscriptionData.Builder subscription = SessionCreateParams.SubscriptionData.builder()
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .putMetadata(BillingService.META_LANG, lang.wire());
    // A trial on top of a whole price taken off says nothing but «0 today» twice.
    if (order.trialDays() != null && !fullDiscount) subscription.setTrialPeriodDays((long) order.trialDays());
    params.setSubscriptionData(subscription.build());
    Session session = billing.client().v1().checkout().sessions().create(params.build());
    return new Begun(session.getId(), session.getClientSecret(), false);
  }

  /** Change the paid plan: how many children, or the period. Stripe prorates. */
  public void change(int parentId, Integer children, BillingPeriod period) throws StripeException {
    BillingAccount account = load(parentId);
    if (account.getStripeSubscriptionId() == null || Plans.accessOf(account.getPlan(), account.getStatus(), account.getGift()) != Access.FAMILY) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    Subscription subscription = billing.client().v1().subscriptions().retrieve(account.getStripeSubscriptionId());
    Catalog.View view = billing.catalog();
    BillingPeriod nextPeriod = period != null ? period : Wire.of(BillingPeriod.class, account.getPeriod());
    int nextChildren = children != null ? children : (account.getChildren() == null ? Catalog.childrenIncluded(view, account.getPlanId()) : account.getChildren());
    // A place in the plan cannot be given up while a child's profile is in it: the profile goes first.
    if (children != null && nextChildren < tx.execute((status) -> childProfiles.countByParentId(parentId))) throw new HttpError(ApiError.CHILDREN_IN_USE);
    Catalog.OrderResult result = Catalog.order(view, account.getPlanId(), account.getRegion(), nextPeriod, nextChildren);
    if (result.refusal() == Catalog.Refusal.BAD_CHILDREN) throw new HttpError(ApiError.INVALID_CHILDREN);
    if (result.order() == null) throw new HttpError(ApiError.INVALID_PLAN);
    Catalog.Order order = result.order();

    SubscriptionUpdateParams.Builder update = SubscriptionUpdateParams.builder().setProrationBehavior(SubscriptionUpdateParams.ProrationBehavior.CREATE_PRORATIONS);
    for (ItemChange change : itemChanges(subscription, view, order)) update.addItem(updateItem(change));
    sync(billing.client().v1().subscriptions().update(subscription.getId(), update.build()));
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
   * What adding `add` children costs now, as Stripe works it out: the extra
   * children's price for the days left of the period, tax included where it is
   * added on top. `prorationDate` fixes the moment the days are counted from —
   * the same date is given to Stripe again when the parent approves, so what
   * was shown is what is charged. A trial charges nothing now: the children
   * are in the first charge after it.
   */
  public record ChildrenQuote(int add, int children, int childrenAfter, long amount, String currency, long prorationDate, boolean trialing, Instant nextCharge) {}

  private record Quoted(ChildrenQuote quote, Subscription subscription, List<ItemChange> changes) {}

  private Quoted quote(int parentId, int add, Long givenDate) throws StripeException {
    BillingAccount account = load(parentId);
    if (account.getStripeSubscriptionId() == null || account.isCancelAtPeriodEnd() || Plans.accessOf(account.getPlan(), account.getStatus(), account.getGift()) != Access.FAMILY) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    if (add < 1) throw new HttpError(ApiError.INVALID_CHILDREN);
    Subscription subscription = billing.client().v1().subscriptions().retrieve(account.getStripeSubscriptionId());
    Catalog.View view = billing.catalog();
    int now = account.getChildren() == null ? Catalog.childrenIncluded(view, account.getPlanId()) : account.getChildren();
    Catalog.OrderResult result = Catalog.order(view, account.getPlanId(), account.getRegion(), Wire.of(BillingPeriod.class, account.getPeriod()), now + add);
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

    boolean trialing = "trialing".equals(subscription.getStatus());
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
    Instant next = trialing ? account.getTrialEnd() : account.getPeriodEnd();
    return new Quoted(new ChildrenQuote(add, now, now + add, Math.max(0, amount), preview.getCurrency(), date, trialing, next), subscription, changes);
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
   * The parent approved: the children are added and the amount shown is
   * charged by Stripe at once (an invoice of the prorations, paid with the card
   * on the subscription). If the amount is no longer what was shown, or the
   * card is declined, nothing changes. The parent gets a letter about it.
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
    sync(updated);
    Invoice invoice = updated.getLatestInvoiceObject();
    long charged = quoted.quote().trialing() || invoice == null || invoice.getAmountPaid() == null ? 0 : invoice.getAmountPaid();
    mailChildrenAdded(parentId, add, charged, quoted.quote().currency(), invoice, lang);
    return new ChildrenAdded(charged, quoted.quote().currency());
  }

  /** The letter about the children added; a letter that cannot go never undoes the payment. */
  private void mailChildrenAdded(int parentId, int add, long charged, String currency, Invoice invoice, Lang lang) {
    try {
      Parent parent = tx.execute((status) -> parents.findById(parentId).orElse(null));
      if (parent == null || parent.getEmail() == null || parent.getEmail().isBlank()) return;
      BillingAccount account = load(parentId);
      Instant next = "trialing".equals(account.getStatus()) ? account.getTrialEnd() : account.getPeriodEnd();
      String date = next == null ? "—" : DateTimeFormatter.ofLocalizedDate(FormatStyle.LONG).withLocale(lang.locale()).withZone(ZoneOffset.UTC).format(next);
      String children = String.valueOf(account.getChildren() == null ? "" : account.getChildren());
      String link = invoice == null || invoice.getHostedInvoiceUrl() == null ? "—" : invoice.getHostedInvoiceUrl();
      String subject = messages.of(Text.MAIL_CHILDREN_SUBJECT, lang);
      String body = charged > 0
          ? messages.of(Text.MAIL_CHILDREN_BODY, lang, String.valueOf(add), children, Billing.formatAmount(charged, currency, lang), link, date)
          : messages.of(Text.MAIL_CHILDREN_BODY_TRIAL, lang, String.valueOf(add), children, "", "", date);
      mailer.send(MailSender.Outgoing.toFamily(MailKind.BILLING, parent.getEmail(), subject, body));
    } catch (Exception err) {
      log.error("[billing] letter about the children of account {} not sent: {}", parentId, err.getMessage());
    }
  }

  /** Go to the free plan at the end of the paid period (`cancel`), or keep Family after all. */
  public void setCancel(int parentId, boolean cancel) throws StripeException {
    BillingAccount account = load(parentId);
    if (account.getStripeSubscriptionId() == null || Plans.accessOf(account.getPlan(), account.getStatus(), account.getGift()) != Access.FAMILY) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    sync(billing.client().v1().subscriptions().update(account.getStripeSubscriptionId(), SubscriptionUpdateParams.builder().setCancelAtPeriodEnd(cancel).build()));
  }

  /** Stripe's customer portal: the card, the invoices. With `cardOnly` it opens straight at changing the card, and comes back to `returnUrl` when that is done. */
  public String portal(int parentId, String returnUrl, boolean cardOnly) throws StripeException {
    BillingAccount account = load(parentId);
    if (account.getStripeCustomerId() == null) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    com.stripe.param.billingportal.SessionCreateParams.Builder params = com.stripe.param.billingportal.SessionCreateParams.builder()
        .setCustomer(account.getStripeCustomerId())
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
   * What the cabinet's «Підписка» shows besides the plan: the cards of the
   * account (their brand, last four digits and expiry — never the number), the
   * one the subscription is paid with marked `isDefault` and listed first, and
   * the latest invoices, newest first, with their pages and PDFs. `card` is the
   * default card alone.
   */
  public Map<String, Object> details(int parentId) throws StripeException {
    BillingAccount account = load(parentId);
    if (account.getStripeCustomerId() == null) return Json.map(Fields.CARD, null, Fields.CARDS, List.of(), Fields.INVOICES, List.of());

    String chosen = defaultCardOf(account);
    List<PaymentMethod> methods = new ArrayList<>(cardsOf(account));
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
    for (Invoice invoice : billing.client().v1().invoices().list(InvoiceListParams.builder().setCustomer(account.getStripeCustomerId()).setLimit(INVOICES_SHOWN).build()).getData()) {
      if ("draft".equals(invoice.getStatus())) continue;
      long amount = "paid".equals(invoice.getStatus()) && invoice.getAmountPaid() != null ? invoice.getAmountPaid() : invoice.getTotal() == null ? 0 : invoice.getTotal();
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
    return Json.map(Fields.CARD, card, Fields.CARDS, cards, Fields.INVOICES, invoices);
  }

  /** How many cards of an account are read; a family keeps a few at most. */
  private static final long CARDS_READ = 20;

  /** The cards the customer keeps in Stripe. */
  private List<PaymentMethod> cardsOf(BillingAccount account) throws StripeException {
    return billing.client().v1().paymentMethods().list(PaymentMethodListParams.builder()
        .setCustomer(account.getStripeCustomerId())
        .setType(PaymentMethodListParams.Type.CARD)
        .setLimit(CARDS_READ)
        .build()).getData().stream().filter((method) -> method.getCard() != null).toList();
  }

  /** The id of the card the account pays with: the subscription's own, else the customer's default; null — none. */
  private String defaultCardOf(BillingAccount account) throws StripeException {
    if (account.getStripeSubscriptionId() != null) {
      String own = billing.client().v1().subscriptions().retrieve(account.getStripeSubscriptionId()).getDefaultPaymentMethod();
      if (own != null) return own;
    }
    Customer customer = billing.client().v1().customers().retrieve(account.getStripeCustomerId(), CustomerRetrieveParams.builder().build());
    return customer.getInvoiceSettings() == null ? null : customer.getInvoiceSettings().getDefaultPaymentMethod();
  }

  /** A card of this account's customer, or 404 `card_not_found` — never another customer's. */
  private PaymentMethod ownCard(BillingAccount account, String id) throws StripeException {
    if (id == null || id.isBlank()) throw new HttpError(ApiError.CARD_NOT_FOUND);
    return cardsOf(account).stream().filter((method) -> method.getId().equals(id)).findFirst().orElseThrow(() -> new HttpError(ApiError.CARD_NOT_FOUND));
  }

  /**
   * A new card is added in the cabinet with Stripe's own fields: a SetupIntent
   * of the customer (off-session use — the subscription charges it later) whose
   * secret the page confirms. The card number never reaches the API.
   */
  public String setupCard(int parentId) throws StripeException {
    BillingAccount account = load(parentId);
    if (account.getStripeCustomerId() == null) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    SetupIntent intent = billing.client().v1().setupIntents().create(SetupIntentCreateParams.builder()
        .setCustomer(account.getStripeCustomerId())
        .addPaymentMethodType("card")
        .setUsage(SetupIntentCreateParams.Usage.OFF_SESSION)
        .build());
    return intent.getClientSecret();
  }

  /** The card the subscription — and every invoice of the customer — is paid with from now on. */
  public void makeDefaultCard(int parentId, String id) throws StripeException {
    BillingAccount account = load(parentId);
    if (account.getStripeCustomerId() == null) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    setDefault(account, ownCard(account, id).getId());
  }

  private void setDefault(BillingAccount account, String id) throws StripeException {
    billing.client().v1().customers().update(account.getStripeCustomerId(), CustomerUpdateParams.builder()
        .setInvoiceSettings(CustomerUpdateParams.InvoiceSettings.builder().setDefaultPaymentMethod(id).build())
        .build());
    if (account.getStripeSubscriptionId() != null) {
      billing.client().v1().subscriptions().update(account.getStripeSubscriptionId(), SubscriptionUpdateParams.builder().setDefaultPaymentMethod(id).build());
    }
  }

  /**
   * A card taken off the account. The last one stays while there is a
   * subscription to pay (409 `card_required`); taking off the card it is paid
   * with makes the newest of the others the default first.
   */
  public void removeCard(int parentId, String id) throws StripeException {
    BillingAccount account = load(parentId);
    if (account.getStripeCustomerId() == null) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    PaymentMethod card = ownCard(account, id);
    List<PaymentMethod> others = cardsOf(account).stream().filter((method) -> !method.getId().equals(card.getId())).toList();
    if (others.isEmpty() && account.getStripeSubscriptionId() != null) throw new HttpError(ApiError.CARD_REQUIRED);
    if (card.getId().equals(defaultCardOf(account)) && !others.isEmpty()) {
      setDefault(account, others.stream().max(Comparator.comparing(PaymentMethod::getCreated, Comparator.nullsFirst(Comparator.naturalOrder()))).orElseThrow().getId());
    }
    billing.client().v1().paymentMethods().detach(card.getId());
  }

  /** The owner gives Family as a gift, or takes the gift back (admin panel). */
  public void setAdminGift(int parentId, boolean on) {
    BillingAccount account = load(parentId);
    clearGift(account);
    if (on) account.setGift(Plans.gift(GiftSource.ADMIN, null));
    save(account);
    // The owner's gift is not Stripe's: the account's row on the other side follows it (a code's gift there stays).
    for (BillingAccount other : tx.execute((status) -> accounts.findAllByParentId(parentId))) {
      if (other.getMode().equals(account.getMode())) continue;
      GiftSource source = Plans.giftSource(other.getGift());
      if (on && other.getGift() == null) other.setGift(Plans.gift(GiftSource.ADMIN, null));
      else if (!on && source == GiftSource.ADMIN) clearGift(other);
      else continue;
      save(other);
    }
  }

  /**
   * How many accounts have a Stripe subscription that still charges (in trial, active, a payment retried) on a side
   * of Stripe — Stripe goes on charging them whatever the paid mode, and whichever side the owner chose.
   */
  public long chargingSubscriptions(BillingMode mode) {
    schema.ensure();
    return tx.execute((status) -> accounts.findAllByMode(mode.wire()).stream().filter((a) -> a.getStripeSubscriptionId() != null && Plans.accessOf(a.getPlan(), a.getStatus(), null) == Access.FAMILY).count());
  }

  /** Every account's plan on the chosen side of Stripe for the admin page, by parent id — what was kept; Stripe is not asked. */
  public Map<Integer, Map<String, Object>> adminViews() {
    schema.ensure();
    Map<Integer, Map<String, Object>> out = new java.util.HashMap<>();
    for (BillingAccount account : tx.execute((status) -> accounts.findAllByMode(billing.mode().wire()))) {
      out.put(account.getParentId(), Json.map(
          Fields.ACCESS, Plans.accessOf(account.getPlan(), account.getStatus(), account.getGift()).wire(),
          Fields.STATUS, account.getStatus(),
          Fields.PERIOD, account.getPeriod(),
          Fields.CHILDREN, account.getChildren(),
          Fields.PERIOD_END, Json.iso(account.getPeriodEnd()),
          Fields.TRIAL_END, Json.iso(account.getTrialEnd()),
          Fields.CANCEL_AT_PERIOD_END, account.isCancelAtPeriodEnd(),
          Fields.GIFT, account.getGift() == null ? null : Plans.giftSource(account.getGift()).wire(),
          Fields.GIFT_CODE, account.getGiftCode(),
          Fields.GIFT_CHILDREN, account.getGiftChildren(),
          Fields.GIFT_UNTIL, Json.iso(account.getGiftUntil())));
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // What Stripe tells (webhooks)
  // ---------------------------------------------------------------------------

  /** A checkout was completed: the subscription belongs to the account that began it. */
  public void checkoutCompleted(Session session) throws StripeException {
    Integer parentId = whole(session.getClientReferenceId());
    if (parentId == null || session.getSubscription() == null || !Boolean.TRUE.equals(tx.execute((status) -> parents.existsById(parentId)))) return;
    BillingAccount account = load(parentId, modeOf(session.getLivemode()));
    account.setStripeCustomerId(session.getCustomer());
    account.setStripeSubscriptionId(session.getSubscription());
    account.setPlan(PlanChoice.PAID.wire());
    account.setChosenAt(Instant.now());
    save(account);
    sync(billing.client(modeOf(session.getLivemode())).v1().subscriptions().retrieve(session.getSubscription()));
  }

  /** A subscription was made, changed or ended: the account follows it. */
  public void sync(Subscription subscription) {
    Integer parentId = subscription.getMetadata() == null ? null : whole(subscription.getMetadata().get(META_PARENT));
    // An account deleted since: its subscription is Stripe's business alone now.
    if (parentId != null && !Boolean.TRUE.equals(tx.execute((status) -> parents.existsById(parentId)))) {
      log.warn("[billing] subscription {} names account {}, which is gone", subscription.getId(), parentId);
      return;
    }
    // The subscription's own side — a webhook of the sandbox while the families pay for real, or the other way.
    BillingMode mode = modeOf(subscription.getLivemode());
    BillingAccount account = parentId != null
        ? load(parentId, mode)
        : tx.execute((status) -> accounts.findFirstByStripeSubscriptionId(subscription.getId()).orElse(null));
    if (account == null) {
      log.warn("[billing] subscription {} belongs to no account", subscription.getId());
      return;
    }
    // The catalogue tells which item is the plan and which the extra children; without it the status alone is kept.
    Catalog.View view = null;
    if (billing.configured(mode)) {
      try {
        view = billing.catalog(mode);
      } catch (StripeException err) {
        log.error("[billing] catalogue not read for subscription {}: {}", subscription.getId(), err.getMessage());
      }
    }
    account.setStripeSubscriptionId(subscription.getId());
    account.setStripeCustomerId(subscription.getCustomer());
    account.setPlan(PlanChoice.PAID.wire());
    account.setStatus(subscription.getStatus());
    account.setTrialEnd(subscription.getTrialEnd() == null ? null : Instant.ofEpochSecond(subscription.getTrialEnd()));
    account.setCancelAtPeriodEnd(Boolean.TRUE.equals(subscription.getCancelAtPeriodEnd()) || subscription.getCancelAt() != null);
    long periodEnd = 0;
    int extra = 0;
    for (SubscriptionItem item : subscription.getItems().getData()) {
      if (item.getCurrentPeriodEnd() != null) periodEnd = Math.max(periodEnd, item.getCurrentPeriodEnd());
      PlanKind kind = view == null ? null : Catalog.kindOf(view, item.getPrice().getProduct());
      if (kind == PlanKind.PAID) {
        account.setPlanId(item.getPrice().getProduct());
        if (item.getPrice().getRecurring() != null) account.setPeriod(item.getPrice().getRecurring().getInterval());
        Catalog.Price price = Catalog.priceById(view, item.getPrice().getId());
        if (price != null) account.setRegion(Catalog.regionOf(price));
      } else if (kind == PlanKind.EXTRA_CHILD && item.getQuantity() != null) {
        extra += item.getQuantity().intValue();
      }
    }
    account.setPeriodEnd(periodEnd > 0 ? Instant.ofEpochSecond(periodEnd) : null);
    if (view != null && account.getPlanId() != null) account.setChildren(Catalog.childrenIncluded(view, account.getPlanId()) + extra);
    save(account);
  }

  private static Integer whole(String text) {
    try {
      return text == null ? null : Integer.valueOf(text.strip());
    } catch (NumberFormatException err) {
      return null;
    }
  }
}
