package com.pulsarkids.api.service;

import com.pulsarkids.api.core.Catalog;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Plans;
import com.pulsarkids.api.data.entity.BillingAccount;
import com.pulsarkids.api.data.entity.Offer;
import com.pulsarkids.api.data.repo.BillingAccountRepository;
import com.pulsarkids.api.data.repo.OfferRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.BillingMode;
import com.pulsarkids.api.model.BillingPeriod;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.GiftSource;
import com.pulsarkids.api.web.HttpError;
import com.stripe.exception.StripeException;
import com.stripe.model.Coupon;
import com.stripe.model.PromotionCode;
import com.stripe.param.PromotionCodeListParams;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The owner's offers (`/admin/offers`): a Stripe promotion code — the discount
 * is made in Stripe — and what Stripe cannot say about taking it from a link:
 * whether a code of 100 % still asks for a card, and how many children it gives.
 * `SubscriptionService.checkout` reads them. Each offer is of one side of
 * Stripe; the admin page shows those of the side the families pay through now.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class OfferService {
  /** What a promotion code looks like (Stripe's own rule, and `@pulsar/platform`'s `PROMO`). */
  private static final Pattern CODE = Pattern.compile("^[A-Za-z0-9_-]{2,64}$");
  private static final String EXPAND_LIST_PROMO_COUPON = "data.promotion.coupon";
  private static final int NOTE_MAX = 300;

  private final BillingService billing;
  private final OfferRepository offers;
  private final BillingAccountRepository accounts;
  private final SchemaService schema;
  private final TransactionTemplate tx;

  /** Stripe's promotion code by its code (any case), active or not, with its coupon; null — Stripe has none. */
  private PromotionCode find(String code) throws StripeException {
    if (code == null || !CODE.matcher(code.strip()).matches()) return null;
    return billing.client().v1().promotionCodes().list(PromotionCodeListParams.builder().setCode(code.strip()).setLimit(1L).addExpand(EXPAND_LIST_PROMO_COUPON).build())
        .getData().stream().findFirst().orElse(null);
  }

  private static Coupon couponOf(PromotionCode code) {
    return code.getPromotion() == null ? null : code.getPromotion().getCouponObject();
  }

  private static BillingMode modeOf(Boolean livemode) {
    return Boolean.TRUE.equals(livemode) ? BillingMode.LIVE : BillingMode.TEST;
  }

  /** What the admin page is told of a code and its coupon. */
  private static Map<String, Object> stripeView(PromotionCode code) {
    Coupon coupon = couponOf(code);
    boolean full = coupon != null && Plans.fullDiscount(coupon.getPercentOff());
    return Json.map(
        Fields.PROMOTION_CODE_ID, code.getId(),
        Fields.CODE, code.getCode(),
        Fields.ACTIVE, Boolean.TRUE.equals(code.getActive()) && coupon != null && Boolean.TRUE.equals(coupon.getValid()),
        Fields.TIMES_REDEEMED, code.getTimesRedeemed(),
        Fields.MAX_REDEMPTIONS, code.getMaxRedemptions(),
        Fields.EXPIRES_AT, code.getExpiresAt() == null ? null : Json.iso(Instant.ofEpochSecond(code.getExpiresAt())),
        Fields.COUPON_ID, coupon == null ? null : coupon.getId(),
        Fields.COUPON_NAME, coupon == null ? null : coupon.getName(),
        Fields.PERCENT_OFF, coupon == null || coupon.getPercentOff() == null ? null : coupon.getPercentOff().doubleValue(),
        Fields.AMOUNT_OFF, coupon == null ? null : coupon.getAmountOff(),
        Fields.CURRENCY, coupon == null ? null : coupon.getCurrency(),
        Fields.DURATION, coupon == null ? null : coupon.getDuration(),
        Fields.DURATION_IN_MONTHS, coupon == null ? null : coupon.getDurationInMonths(),
        Fields.FULL_DISCOUNT, full,
        // Whether it can be Family with no card at all: a 100 % coupon for ever or for some months (not one of a single invoice).
        Fields.GIFTABLE, full && Plans.giftEnd(coupon.getDuration(), coupon.getDurationInMonths(), Instant.now()) != null);
  }

  /** A code as Stripe has it — for the admin page to show before the offer is made. */
  public Map<String, Object> check(String code) throws StripeException {
    PromotionCode found = find(code);
    if (found == null) throw new HttpError(ApiError.OFFER_NOT_FOUND);
    return stripeView(found);
  }

  /** Every offer with its code as Stripe has it now (null — gone from Stripe) and how many accounts hold a gift of it. */
  public List<Map<String, Object>> list() throws StripeException {
    schema.ensure();
    String mode = billing.mode().wire();
    List<Offer> all = tx.execute((status) -> offers.findAllByModeOrderByCreatedAtDesc(mode));
    Map<String, Integer> gifts = new HashMap<>();
    for (BillingAccount account : tx.execute((status) -> accounts.findAllByMode(mode))) {
      if (Plans.giftSource(account.getGift()) != GiftSource.PROMO) continue;
      String id = Plans.giftCodeId(account.getGift());
      if (id != null && !Plans.giftEnded(account.getGiftUntil(), Instant.now())) gifts.merge(id, 1, Integer::sum);
    }
    List<Map<String, Object>> out = new ArrayList<>();
    for (Offer offer : all) {
      PromotionCode code = find(offer.getCode());
      out.add(Json.map(
          Fields.CODE, offer.getCode(),
          Fields.PROMOTION_CODE_ID, offer.getPromotionCodeId(),
          Fields.FULL_DISCOUNT, offer.isFullDiscount(),
          Fields.CARD_REQUIRED, offer.isCardRequired(),
          Fields.CHILDREN, offer.getChildren(),
          Fields.PERIOD, offer.getPeriod(),
          Fields.NOTE, offer.getNote(),
          Fields.CREATED_AT, Json.iso(offer.getCreatedAt()),
          Fields.GIFTS, gifts.getOrDefault(offer.getPromotionCodeId(), 0),
          Fields.STRIPE, code == null || !code.getId().equals(offer.getPromotionCodeId()) ? null : stripeView(code)));
    }
    return out;
  }

  /** Makes an offer of a code Stripe has, or changes the one there is. */
  public void save(String code, boolean cardRequired, int children, BillingPeriod period, String note) throws StripeException {
    if (children < 1 || children > Catalog.MAX_CHILDREN || period == null) throw new HttpError(ApiError.INVALID_OFFER);
    PromotionCode found = find(code);
    if (found == null) throw new HttpError(ApiError.OFFER_NOT_FOUND);
    Coupon coupon = couponOf(found);
    schema.ensure();
    tx.executeWithoutResult((status) -> {
      Offer offer = offers.findById(found.getId()).orElseGet(Offer::new);
      offer.setPromotionCodeId(found.getId());
      offer.setMode(modeOf(found.getLivemode()).wire());
      offer.setCode(found.getCode());
      offer.setFullDiscount(coupon != null && Plans.fullDiscount(coupon.getPercentOff()));
      offer.setCardRequired(cardRequired);
      offer.setChildren(children);
      offer.setPeriod(period.wire());
      String text = note == null ? "" : note.strip();
      offer.setNote(text.length() > NOTE_MAX ? text.substring(0, NOTE_MAX) : text);
      offers.save(offer);
    });
  }

  /** The offer is gone; a link with its code then works as a plain code of Stripe's. Gifts already given stay. */
  public void delete(String promotionCodeId) {
    schema.ensure();
    tx.executeWithoutResult((status) -> offers.deleteById(promotionCodeId));
  }
}
