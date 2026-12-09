package com.pulsarkids.api.service.billing.subscription.checkout;

import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.core.billing.subscription.Begun;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.service.billing.subscription.CurrentPlanService;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.core.billing.subscription.Plan;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.service.billing.stripe.StripeCustomers;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.service.billing.stripe.StripeSubscriptions;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.service.billing.subscription.promo.PromoCodeService;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.service.billing.stripe.BillingStatusService;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_PARENT;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_SIGNUP_PROMO;

import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.model.billing.PromoReward;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.model.plans.Access;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.stripe.exception.StripeException;
import com.stripe.model.Discount;
import com.stripe.model.PromotionCode;
import com.stripe.model.checkout.Session;
import com.stripe.param.CustomerRetrieveParams;
import com.stripe.param.checkout.SessionCreateParams;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/** A plan chosen by the parent: the free one, or a paid one through Stripe Checkout. */
@Slf4j
@Service
@RequiredArgsConstructor
public class CheckoutService {
  private static final String INTEGRATION = "pulsar_family_";

  private final BillingService billing;
  private final BillingStatusService billingStatus;
  private final CatalogService catalogs;
  private final CurrentPlanService currentPlans;
  private final PromoCodeService promoCodes;
  private final StripeCustomers customers;
  private final StripeSubscriptions stripeSubscriptions;

  /** The parent chose Basic: a subscription of its price of nothing, in their region. Not over Family — that is cancelled through `setCancel`. */
  public void chooseFree(int parentId, String email, String country, Lang lang) {
    Plan plan = currentPlans.planOrFail(parentId);
    if (plan.held()) throw new HttpError(ApiError.ALREADY_PAID);
    if (plan.subscriptionId() != null) return;
    try {
      if (stripeSubscriptions.makeZero(parentId, email, country, lang, PlanTier.FREE, Map.of()) == null) throw new HttpError(ApiError.INVALID_PLAN);
    } catch (StripeException err) {
      log.error("[billing] the free plan not made for account {}: {}", parentId, err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  /**
   * Begins paying for Family: Stripe's Checkout in `elements` mode — the page draws the summary itself and mounts
   * Stripe's address and card fields beside it. `promo` — a code from the link the parent came by (or, with none, the
   * partner's code the account came with): applied if Stripe has it usable, refused neutrally otherwise
   * (`offer_inactive`, spec §3.5). A code of a coupon 100 % off for ever makes Family theirs with no checkout (a
   * subscription of nothing — Stripe counts the use); a code with `trial_days` gives that trial instead of the plan's.
   */
  public Begun checkout(int parentId, String email, Catalog.Order order, String promo, Lang lang, String returnUrl) throws StripeException {
    Plan plan = currentPlans.planOrFail(parentId);
    // A family on Basic may pay for Family; anything else it holds is changed, not bought again.
    boolean upgrade = plan.access() == Access.BASIC && CatalogProducts.tierOf(catalogs.catalog(), order.planId()) == PlanTier.FAMILY;
    if (plan.held() && !upgrade) throw new HttpError(ApiError.ALREADY_PAID);
    BillingMode mode = billing.mode();
    String customer = customers.ensureCustomer(parentId, email, lang, mode);
    customers.speak(mode, customer, lang);

    boolean given = promo != null && !promo.isBlank();
    if (!given) {
      // The partner's code the family came with is theirs at the payment too.
      Map<String, String> meta = billing.client(mode).v1().customers().retrieve(customer, CustomerRetrieveParams.builder().build()).getMetadata();
      promo = meta == null ? null : meta.get(META_SIGNUP_PROMO);
    }
    PromotionCode code = promo == null || promo.isBlank() ? null : promoCodes.findCode(mode, promo);
    if (given && code == null) throw new HttpError(ApiError.OFFER_INACTIVE);
    ApiError refusal = code == null ? null : promoCodes.refusalOf(code, customer, order.period());
    if (refusal != null && given) throw new HttpError(refusal);
    if (refusal != null) code = null;
    boolean fullDiscount = false;
    // A family that pays already begins no trial.
    Integer trialDays = upgrade ? null : order.trialDays();
    if (code != null) {
      PromoReward reward = PromoCodeService.rewardOf(code);
      if (reward == PromoReward.LIFETIME_FREE) {
        stripeSubscriptions.freeSubscription(parentId, email, order, code.getId(), lang);
        return new Begun(null, null, true, false);
      }
      fullDiscount = reward == PromoReward.ZERO_PRICE_CHECKOUT;
      if (PromoCodeService.trialDaysOf(code) != null && !upgrade) trialDays = PromoCodeService.trialDaysOf(code);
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
        .setAutomaticTax(SessionCreateParams.AutomaticTax.builder().setEnabled(billingStatus.taxReady()).build())
        .setIntegrationIdentifier(INTEGRATION + BillingService.randomLetters(8))
        .addLineItem(SessionCreateParams.LineItem.builder().setPrice(order.planPriceId()).setQuantity(1L).build())
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .putMetadata(StripeWords.META_LANG, lang.wire());
    if (order.extraChildren() > 0) params.addLineItem(SessionCreateParams.LineItem.builder().setPrice(order.extraPriceId()).setQuantity((long) order.extraChildren()).build());
    // Stripe takes one discount: a code given already; else the plan's start discount (the first month −30 %), which
    // shuts the field to type a code into; else that field.
    boolean intro = code == null && order.introCouponId() != null;
    if (code != null) params.addDiscount(SessionCreateParams.Discount.builder().setPromotionCode(code.getId()).build());
    else if (intro) params.addDiscount(SessionCreateParams.Discount.builder().setCoupon(order.introCouponId()).build());
    else params.setAllowPromotionCodes(true);
    SessionCreateParams.SubscriptionData.Builder subscription = SessionCreateParams.SubscriptionData.builder()
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .putMetadata(StripeWords.META_LANG, lang.wire());
    // A trial on top of a whole price taken off says nothing but «0 today» twice.
    if (trialDays != null && !fullDiscount) subscription.setTrialPeriodDays((long) trialDays);
    params.setSubscriptionData(subscription.build());
    Session session = billing.client(mode).v1().checkout().sessions().create(params.build());
    return new Begun(session.getId(), session.getClientSecret(), false, intro);
  }
}
