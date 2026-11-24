package com.pulsarkids.api.core;

import com.pulsarkids.api.model.Access;
import java.math.BigDecimal;
import java.util.regex.Pattern;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The few rules of a plan that are ours, with no Stripe and no database in them — what a plan IS lives in Stripe
 * (`service/SubscriptionService`).
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Plans {
  /** Stripe's word for a coupon that discounts every invoice, for ever. */
  private static final String FOREVER = "forever";
  /** What a promotion code looks like (Stripe's own rule, and `@pulsar/platform`'s `PROMO`). */
  private static final Pattern CODE = Pattern.compile("^[A-Za-z0-9_-]{2,64}$");
  /** From which sign-in on a parent with no plan must choose one. */
  public static final int ASK_FROM_LOGIN = 2;

  /** Whether the parent must choose a plan before going on: the paid mode is on, nothing is chosen, and this is not their first sign-in. */
  public static boolean mustChoose(boolean paidMode, Access access, int logins) {
    return paidMode && access == Access.NONE && logins >= ASK_FROM_LOGIN;
  }

  /** A coupon that takes 100 % off for ever: Family for nothing — no payment form, no card, for as long as the subscription lasts. */
  public static boolean freeForever(BigDecimal percentOff, String duration) {
    return fullDiscount(percentOff) && FOREVER.equals(duration);
  }

  /** A coupon that takes the whole price off — for ever, for some months, or once. */
  public static boolean fullDiscount(BigDecimal percentOff) {
    return percentOff != null && percentOff.compareTo(BigDecimal.valueOf(100)) == 0;
  }

  /** Text that can be a promotion code; anything else a link carries is dropped. */
  public static boolean isCode(String text) {
    return text != null && CODE.matcher(text.strip()).matches();
  }
}
