package com.pulsarkids.api.core.billing.subscription;

import com.stripe.model.Coupon;
import com.stripe.model.Discount;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The next two payments of a Family as the parent will be charged them. The next one is Stripe's own preview of the
 * subscription's next invoice — so the trial, a free week or month a code gave (a later `trial_end`), every discount
 * stacked on it (the season's start discount and the one taken to stay) are counted by Stripe, not guessed here. The
 * one after is the full price with only the discounts that still hold on its day (`forever`, `repeating` not yet over;
 * a `once` discount is spent by the next invoice).
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class PaymentSchedule {
  private static final String ONCE = "once";
  private static final String FOREVER = "forever";
  private static final String YEAR = "year";
  private static final int PERCENT = 100;


  /**
   * `nextAmount` — what the next invoice charges; `full` — the plan's price with no discount (tax as in the invoice);
   * `then` / `thenAmount` — the payment after it; `discountUntil` — the last day a discount lasting past `then` holds
   * (null — none such, or one that lasts for ever: `discountForever`).
   */
  public record Payments(Instant next, long nextAmount, long full, String currency, Instant then, long thenAmount, Instant discountUntil, boolean discountForever) {}

  /**
   * @param subtotal  the next invoice's sum before discounts and exclusive tax
   * @param discounted what its discounts took off
   * @param total     what it charges
   */
  public static Payments of(Instant next, String period, long subtotal, long discounted, long total, String currency, List<Discount> discounts) {
    // The tax added on top (exclusive prices) scales with the net sum; inclusive prices give 1.
    long net = subtotal - discounted;
    double tax = net > 0 ? (double) total / net : 1.0;
    long full = Math.round(subtotal * tax);
    Instant then = onePeriodAfter(next, period);
    double left = subtotal;
    Instant until = null;
    boolean forever = false;
    for (Discount discount : discounts) {
      Coupon coupon = discount.getSource() == null ? null : discount.getSource().getCouponObject();
      if (coupon == null || ONCE.equals(coupon.getDuration())) continue;
      boolean lasts = FOREVER.equals(coupon.getDuration());
      Instant end = discount.getEnd() == null ? null : Instant.ofEpochSecond(discount.getEnd());
      if (!lasts && (end == null || !end.isAfter(then))) continue;
      if (lasts) forever = true;
      else if (until == null || end.isAfter(until)) until = end;
      if (coupon.getPercentOff() != null) left -= left * coupon.getPercentOff().doubleValue() / PERCENT;
      else if (coupon.getAmountOff() != null) left = Math.max(0, left - coupon.getAmountOff());
    }
    return new Payments(next, total, full, currency, then, Math.round(left * tax), until, forever);
  }

  static Instant onePeriodAfter(Instant from, String period) {
    var at = from.atZone(ZoneOffset.UTC);
    return (YEAR.equals(period) ? at.plusYears(1) : at.plusMonths(1)).toInstant();
  }
}
