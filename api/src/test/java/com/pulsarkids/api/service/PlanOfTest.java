package com.pulsarkids.api.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.pulsarkids.api.core.Catalog;
import com.pulsarkids.api.model.Access;
import com.pulsarkids.api.model.BillingMode;
import com.pulsarkids.api.model.GiftSource;
import com.stripe.model.Subscription;
import com.stripe.net.ApiResource;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** What an account has, read off its subscriptions as Stripe sends them (`SubscriptionService.planOf`). */
class PlanOfTest {
  private static final Catalog.View VIEW = Catalog.build(
      List.of(
          new Catalog.Product("pulsar_basic", "Basic", true, Map.of("app", "pulsar-kids", "kind", "free", "daily_minutes", "15"), List.of()),
          new Catalog.Product("pulsar_family_pro", "Family", true, Map.of("app", "pulsar-kids", "kind", "paid", "children_included", "3"), List.of()),
          new Catalog.Product("pulsar_extra_child", "Extra", true, Map.of("app", "pulsar-kids", "kind", "extra_child", "plan", "pulsar_family_pro"), List.of())),
      List.of(
          new Catalog.Price("price_basic_ua", "pulsar_basic", "uah", "month", 0, true, Map.of("region", "UA", "countries", "UA"), "inclusive"),
          new Catalog.Price("price_family_ua", "pulsar_family_pro", "uah", "year", 69900, true, Map.of("region", "UA", "countries", "UA"), "inclusive"),
          new Catalog.Price("price_extra_ua", "pulsar_extra_child", "uah", "year", 13900, true, Map.of("region", "UA", "countries", "UA"), "inclusive")));

  private static Subscription sub(String status, String discounts, String... items) {
    String json = "{\"id\":\"sub_" + status + "\",\"object\":\"subscription\",\"customer\":\"cus_1\",\"status\":\"" + status + "\",\"cancel_at_period_end\":false,"
        + "\"discounts\":" + discounts + ",\"items\":{\"object\":\"list\",\"data\":[" + String.join(",", items) + "]}}";
    return ApiResource.GSON.fromJson(json, Subscription.class);
  }

  /** The owner's «Безкоштовно 2 місяці»: a Family in a trial to 2027-01-26, marked in its metadata. */
  private static Subscription giftMonths(String status) {
    String json = "{\"id\":\"sub_gift2m\",\"object\":\"subscription\",\"customer\":\"cus_1\",\"status\":\"" + status + "\",\"cancel_at_period_end\":false,"
        + "\"trial_end\":" + TRIAL_END + ",\"metadata\":{\"gift_by\":\"owner\",\"gift_months\":\"2\"},\"discounts\":[],"
        + "\"items\":{\"object\":\"list\",\"data\":[" + item("price_family_ua", "pulsar_family_pro", "year", 1) + "]}}";
    return ApiResource.GSON.fromJson(json, Subscription.class);
  }

  private static final long TRIAL_END = Instant.parse("2027-01-26T10:00:00Z").getEpochSecond();

  private static String item(String price, String product, String interval, int quantity) {
    return "{\"id\":\"si_" + price + "\",\"object\":\"subscription_item\",\"quantity\":" + quantity + ",\"current_period_end\":1893456000,"
        + "\"price\":{\"id\":\"" + price + "\",\"object\":\"price\",\"product\":\"" + product + "\",\"recurring\":{\"interval\":\"" + interval + "\"}}}";
  }

  private static final String NO_DISCOUNT = "[]";

  private static String coupon(String id) {
    return "[{\"id\":\"di_1\",\"object\":\"discount\",\"source\":{\"type\":\"coupon\",\"coupon\":{\"id\":\"" + id + "\",\"object\":\"coupon\",\"percent_off\":100,\"duration\":\"forever\",\"valid\":true}},"
        + "\"promotion_code\":{\"id\":\"promo_1\",\"object\":\"promotion_code\",\"code\":\"FREE-QE6VY9\"}}]";
  }

  @Test
  void noSubscriptionIsNothingChosenAndAnEndedOneIsBasic() {
    assertEquals(Access.NONE, SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(), VIEW).access());
    Subscription ended = sub("canceled", NO_DISCOUNT, item("price_family_ua", "pulsar_family_pro", "year", 1));
    assertEquals(Access.FREE, SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(ended), VIEW).access(), "a Family that ended falls back to Basic");
  }

  @Test
  void basicIsASubscriptionOfNothingAndFamilyWinsOverIt() {
    Subscription basic = sub("active", NO_DISCOUNT, item("price_basic_ua", "pulsar_basic", "month", 1));
    SubscriptionService.Plan plan = SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(basic), VIEW);
    assertEquals(Access.FREE, plan.access());
    assertEquals(1, plan.children());
    Subscription family = sub("trialing", NO_DISCOUNT, item("price_family_ua", "pulsar_family_pro", "year", 1), item("price_extra_ua", "pulsar_extra_child", "year", 2));
    SubscriptionService.Plan both = SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(basic, family), VIEW);
    assertEquals(Access.FAMILY, both.access());
    assertEquals(5, both.children(), "three included and two paid for");
    assertEquals("year", both.period());
    assertEquals("UA", both.region());
    assertNull(both.gift());
  }

  @Test
  void aCouponOfEverythingIsAGiftAFoundersOrACodes() {
    SubscriptionService.Plan code = SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(sub("active", coupon("FREE_100_FOREVER"), item("price_family_ua", "pulsar_family_pro", "year", 1))), VIEW);
    assertEquals(Access.GIFT, code.access());
    assertEquals(GiftSource.PROMO, code.gift());
    assertEquals("FREE-QE6VY9", code.giftCode());
    SubscriptionService.Plan founder = SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(sub("active", coupon("FOUNDER_100_FOREVER"), item("price_family_ua", "pulsar_family_pro", "year", 1))), VIEW);
    assertEquals(GiftSource.FOUNDER, founder.gift());
    // A Family whose payment is given up on gives Basic.
    assertEquals(Access.FREE, SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(sub("unpaid", NO_DISCOUNT, item("price_family_ua", "pulsar_family_pro", "year", 1))), VIEW).access());
  }

  @Test
  void theOwnersTwoMonthsAreAGiftUntilTheirTrialEnds() {
    SubscriptionService.Plan plan = SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(giftMonths("trialing")), VIEW);
    assertEquals(Access.GIFT, plan.access());
    assertEquals(GiftSource.MONTHS, plan.gift());
    assertEquals(Instant.ofEpochSecond(TRIAL_END), plan.giftUntil());
    assertEquals(3, plan.children(), "the children the plan includes");
    assertFalse(plan.giftOver());
  }

  @Test
  void theOwnersTwoMonthsPausedLeaveNoPlanAndTheChildrenStopped() {
    SubscriptionService.Plan over = SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(giftMonths("paused")), VIEW);
    assertEquals(Access.NONE, over.access());
    assertTrue(over.giftOver());
    assertEquals("sub_gift2m", over.subscriptionId());
    assertEquals(Instant.ofEpochSecond(TRIAL_END), over.giftUntil());
    // A plan chosen after it wins: Basic, and the 2 months no longer say anything.
    Subscription basic = sub("active", NO_DISCOUNT, item("price_basic_ua", "pulsar_basic", "month", 1));
    SubscriptionService.Plan chose = SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(giftMonths("paused"), basic), VIEW);
    assertEquals(Access.FREE, chose.access());
    assertFalse(chose.giftOver());
    // A card added during the 2 months: once Stripe charges, it is a Family paid for.
    assertEquals(Access.FAMILY, SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(giftMonths("active")), VIEW).access());
  }

  @Test
  void theTwoMonthsEndTwoCalendarMonthsAfterTheDayGiven() {
    assertEquals(Instant.parse("2027-01-26T10:00:00Z"), SubscriptionService.giftMonthsEnd(Instant.parse("2026-11-26T10:00:00Z")));
    assertEquals(Instant.parse("2027-02-28T10:00:00Z"), SubscriptionService.giftMonthsEnd(Instant.parse("2026-12-31T10:00:00Z")), "no 31 February");
  }
}
