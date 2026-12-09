package com.pulsarkids.api.service.billing.subscription.promo;

import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.core.billing.subscription.CodeView;
import com.pulsarkids.api.service.billing.stripe.PlanCache;
import com.pulsarkids.api.service.billing.stripe.StripeCustomers;
import com.pulsarkids.api.service.billing.stripe.StripeSubscriptions;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_SIGNUP_OFFER;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_SIGNUP_PROMO;

import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.plans.Plans;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.billing.PromoReward;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.billing.perks.EngagementPerksService;
import com.pulsarkids.api.service.marketing.showcase.ShowcaseService;
import com.stripe.exception.StripeException;
import com.stripe.model.Coupon;
import com.stripe.model.PromotionCode;
import com.stripe.param.CustomerRetrieveParams;
import com.stripe.param.CustomerUpdateParams;
import com.stripe.param.PromotionCodeListParams;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/** The promotion codes of Stripe a family brings: checked, shown, and taken at sign-in or later. */
@Slf4j
@Service
@RequiredArgsConstructor
public class PromoCodeService {
  private static final String EXPAND_LIST_PROMO_COUPON = "data.promotion.coupon";
  /** A promotion code that gives more days of trial than the plan's: its metadata. */
  private static final String META_TRIAL_DAYS = "trial_days";

  private final BillingService billing;
  private final SettingsService siteSettings;
  private final ShowcaseService showcase;
  private final PlanCache cache;
  private final StripeCustomers customers;
  private final StripeSubscriptions stripeSubscriptions;

  /** Why a personal code (the engagement letter's) cannot be taken by this customer for this period; null — it can, or it is not personal. */
  public ApiError refusalOf(PromotionCode code, String customer, BillingPeriod period) {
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
      ApiError refusal = refusalOf(code, customers.customerOf(parentId, mode), period);
      if (refusal != null) throw new HttpError(refusal);
      return Json.map(Fields.CODE, code.getCode(), BillingFields.PERCENT, couponOf(code).getPercentOff());
    } catch (StripeException err) {
      log.error("[billing] code not checked: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  /** An active promotion code of Stripe by its text, with its coupon — or null for one Stripe has not, or has spent. */
  public PromotionCode findCode(BillingMode mode, String text) throws StripeException {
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
  public static PromoReward rewardOf(PromotionCode code) {
    Coupon coupon = couponOf(code);
    if (coupon != null && Plans.freeForever(coupon.getPercentOff(), coupon.getDuration())) return PromoReward.LIFETIME_FREE;
    if (coupon != null && Plans.fullDiscount(coupon.getPercentOff())) return PromoReward.ZERO_PRICE_CHECKOUT;
    if (trialDaysOf(code) != null) return PromoReward.EXTENDED_TRIAL;
    return PromoReward.PERCENT_DISCOUNT;
  }

  public static Integer trialDaysOf(PromotionCode code) {
    String days = code.getMetadata() == null ? null : code.getMetadata().get(META_TRIAL_DAYS);
    try {
      int value = days == null ? 0 : Integer.parseInt(days.strip());
      return value > 0 ? value : null;
    } catch (NumberFormatException err) {
      return null;
    }
  }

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
      if (!codes && !siteSettings.paidModeOn()) return null;
      String customer = customers.ensureCustomer(parentId, email, lang, mode);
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
      if (reward == PromoReward.LIFETIME_FREE && !cache.read(parentId).held()) {
        stripeSubscriptions.freeSubscription(parentId, email, country, partner.getId(), lang);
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
}
