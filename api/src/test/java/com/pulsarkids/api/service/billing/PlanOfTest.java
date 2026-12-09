package com.pulsarkids.api.service.billing;

import com.pulsarkids.api.service.billing.SubscriptionService;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.model.plans.Access;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.model.billing.GiftSource;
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
    assertEquals(Access.MAX, code.access());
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
    assertEquals(Access.MAX, plan.access());
    assertEquals(GiftSource.MONTHS, plan.gift());
    assertEquals(Instant.ofEpochSecond(TRIAL_END), plan.giftUntil());
    assertEquals(3, plan.children(), "the children the plan includes");
  }

  @Test
  void theOwnersTwoMonthsOverAreTheFreePlan() {
    assertEquals(Access.FREE, SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(giftMonths("paused")), VIEW).access());
    // A card added during the 2 months: once Stripe charges, it is a Family paid for.
    assertEquals(Access.FAMILY, SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(giftMonths("active")), VIEW).access());
  }

  private static Subscription freeMonths(String status) {
    return ApiResource.GSON.fromJson(ApiResource.GSON.toJson(giftMonths(status)).replace("\"gift_months\"", "\"gift_free_months\""), Subscription.class);
  }

  @Test
  void theOwnersFreeMonthsKeepThePlanUntilTheyAreOver() {
    SubscriptionService.Plan plan = SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(freeMonths("trialing")), VIEW);
    assertEquals(Access.FAMILY, plan.access(), "the plan they had, not Max");
    assertEquals(GiftSource.FREE_MONTHS, plan.gift());
    assertEquals(Instant.ofEpochSecond(TRIAL_END), plan.giftUntil());
    SubscriptionService.Plan over = SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(freeMonths("active")), VIEW);
    assertEquals(Access.FAMILY, over.access());
    assertNull(over.gift());
    assertNull(over.giftUntil());
  }

  @Test
  void theRemainderIsThePaidTimeAheadLessItsDiscount() {
    String invoice = "{\"object\":\"invoice\",\"currency\":\"pln\",\"lines\":{\"object\":\"list\",\"data\":["
        + "{\"amount\":1200,\"discount_amounts\":[{\"amount\":200}],\"period\":{\"start\":1000,\"end\":2000}},"
        + "{\"amount\":500,\"period\":{\"start\":0,\"end\":1000}}]}}";
    SubscriptionService.Remainder left = SubscriptionService.remainderOf(List.of(ApiResource.GSON.fromJson(invoice, com.stripe.model.Invoice.class)), Instant.ofEpochSecond(1250));
    assertEquals(750, left.amount());
    assertEquals("pln", left.currency());
    assertEquals(0, SubscriptionService.remainderOf(List.of(), Instant.now()).amount());
  }

  /** The four plans' products beside the two before them — as they stand while subscriptions move. */
  private static final Catalog.View FOUR = Catalog.build(
      List.of(
          product("pulsar_free", "free", "free"), product("pulsar_basic", "paid", "basic"), product("pulsar_family", "paid", "family"),
          product("pulsar_max", "admin_only", "max"), new Catalog.Product("pulsar_family_pro", "Family", true, Map.of("app", "pulsar-kids", "kind", "paid"), List.of())),
      List.of(new Catalog.Price("price_free_ua", "pulsar_free", "uah", "month", 0, true, Map.of("region", "UA", "countries", "UA"), "inclusive"),
          new Catalog.Price("price_basic_paid", "pulsar_basic", "uah", "month", 4900, true, Map.of("region", "UA", "countries", "UA"), "inclusive")));

  private static Catalog.Product product(String id, String kind, String tier) {
    return new Catalog.Product(id, id, true, Map.of("app", "pulsar-kids", "kind", kind, "tier", tier), List.of());
  }

  private static Access access(Subscription... subscriptions) {
    return SubscriptionService.planOf(BillingMode.TEST, "cus_1", List.of(subscriptions), FOUR).access();
  }

  private static String priced(String product, long amount) {
    return item("p_" + product, product, "month", 1).replace("\"object\":\"price\"", "\"object\":\"price\",\"unit_amount\":" + amount);
  }

  @Test
  void theProductSaysWhichOfTheFourPlans() {
    assertEquals(Access.FREE, access(sub("active", NO_DISCOUNT, priced("pulsar_free", 0))));
    assertEquals(Access.BASIC, access(sub("active", NO_DISCOUNT, priced("pulsar_basic", 4900))));
    assertEquals(Access.FAMILY, access(sub("active", NO_DISCOUNT, priced("pulsar_family", 7900))));
    assertEquals(Access.FAMILY, access(sub("active", NO_DISCOUNT, priced("pulsar_family_pro", 7900))), "not moved yet");
    assertEquals(Access.MAX, access(sub("active", NO_DISCOUNT, priced("pulsar_max", 0))));
    assertEquals(Access.MAX, access(sub("active", coupon("FREE_100_FOREVER"), priced("pulsar_family", 7900))));
  }

  @Test
  void aSubscriptionOfNothingOnTheProductThatBecamePaidIsTheFreePlan() {
    assertEquals(Access.FREE, access(sub("active", NO_DISCOUNT, priced("pulsar_basic", 0))));
  }

  @Test
  void theHighestPlanHolds() {
    assertEquals(Access.FAMILY, access(sub("active", NO_DISCOUNT, priced("pulsar_basic", 4900)), sub("trialing", NO_DISCOUNT, priced("pulsar_family", 7900))));
  }

  @Test
  void aWholeDiscountThatEndsIsAFamilyPaidForNotMax() {
    String once = coupon("THREE_MONTHS").replace("\"duration\":\"forever\"", "\"duration\":\"repeating\"");
    assertEquals(Access.FAMILY, access(sub("active", once, priced("pulsar_family", 7900))));
  }

  @Test
  void theClientsSeeOneProductOfAPlanAndNeverMax() {
    assertEquals(List.of("pulsar_free", "pulsar_basic", "pulsar_family"), FOUR.plans().stream().map((plan) -> plan.get("id")).toList());
  }
}
