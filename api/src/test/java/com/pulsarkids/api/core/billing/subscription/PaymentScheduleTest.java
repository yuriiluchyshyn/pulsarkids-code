package com.pulsarkids.api.core.billing.subscription;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.stripe.model.Discount;
import com.stripe.net.ApiResource;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;

/** The next two payments of a Family (`PaymentSchedule`). */
class PaymentScheduleTest {
  private static final Instant TRIAL_END = Instant.parse("2026-12-04T10:00:00Z");

  private static Discount discount(String duration, double percent, Instant end) {
    String json = "{\"id\":\"di_" + duration + "\",\"object\":\"discount\",\"end\":" + (end == null ? "null" : end.getEpochSecond())
        + ",\"source\":{\"type\":\"coupon\",\"coupon\":{\"id\":\"C_" + duration + "\",\"object\":\"coupon\",\"percent_off\":" + percent
        + ",\"duration\":\"" + duration + "\",\"valid\":true}}}";
    return ApiResource.GSON.fromJson(json, Discount.class);
  }

  @Test
  void aSeasonDiscountEndingInTheTrialStillLeavesTheFullPriceOnePeriodAfterTheFirstPayment() {
    // Black Friday: −50 % for a month from the start (ends 27 December), the trial to 4 December, and −30 % taken to stay.
    List<Discount> discounts = List.of(discount("repeating", 50, Instant.parse("2026-12-27T10:00:00Z")), discount("once", 30, null));
    PaymentSchedule.Payments p = PaymentSchedule.of(TRIAL_END, "month", 1999, 1299, 700, "pln", discounts);
    assertEquals(TRIAL_END, p.next());
    assertEquals(700, p.nextAmount(), "the first payment is what Stripe's preview charges, both discounts on it");
    assertEquals(1999, p.full());
    assertEquals(Instant.parse("2027-01-04T10:00:00Z"), p.then());
    assertEquals(1999, p.thenAmount(), "both discounts are spent by then");
    assertNull(p.discountUntil());
    assertFalse(p.discountForever());
  }

  @Test
  void aDiscountLastingPastTheSecondPaymentIsCountedAndItsEndTold() {
    Instant end = Instant.parse("2027-03-04T10:00:00Z");
    PaymentSchedule.Payments p = PaymentSchedule.of(TRIAL_END, "month", 2000, 1000, 1000, "pln", List.of(discount("repeating", 50, end)));
    assertEquals(1000, p.thenAmount());
    assertEquals(end, p.discountUntil());
  }

  @Test
  void exclusiveTaxIsKeptInTheFullPrice() {
    PaymentSchedule.Payments p = PaymentSchedule.of(TRIAL_END, "year", 10000, 0, 12300, "usd", List.of(discount("forever", 10, null)));
    assertEquals(12300, p.full());
    assertEquals(11070, p.thenAmount());
    assertTrue(p.discountForever());
    assertEquals(Instant.parse("2027-12-04T10:00:00Z"), p.then());
  }
}
