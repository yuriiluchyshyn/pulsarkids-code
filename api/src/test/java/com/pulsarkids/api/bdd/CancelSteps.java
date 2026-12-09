package com.pulsarkids.api.bdd;

import com.pulsarkids.api.core.billing.CatalogPrices;
import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.model.account.AccountFields;
import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.http.Headers;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.AfterCancel;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.billing.stripe.PlanCache;
import com.pulsarkids.api.service.billing.stripe.StripeCustomers;
import com.pulsarkids.api.service.billing.subscription.events.StripeEventsService;
import com.pulsarkids.api.support.TestEnv;
import com.stripe.model.Customer;
import com.stripe.model.Discount;
import com.stripe.model.PaymentMethod;
import com.stripe.model.Subscription;
import com.stripe.param.CustomerRetrieveParams;
import com.stripe.param.PaymentMethodAttachParams;
import com.stripe.param.SubscriptionCreateParams;
import com.stripe.param.SubscriptionRetrieveParams;
import io.cucumber.java.After;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;

/**
 * The steps of docs/specs/features/subscription-cancel.feature (@api @stripe): Family cancelled at once with a reason
 * and nothing refunded, or kept with the discount offered to stay — once per subscription. Against Stripe's sandbox;
 * a family's Family is made straight in Stripe as a trial (no card needed), the rest through the service's addresses.
 * Every account made is deleted after the scenario, and its Stripe customer with it.
 */
public class CancelSteps {
  private static final HttpClient HTTP = HttpClient.newHttpClient();
  private static final String PAID_PLAN = "pulsar_family";
  private static final int CHILDREN = 3;
  private static final long TRIAL_DAYS = 7;

  @LocalServerPort
  int port;

  @Autowired
  BillingService billing;
  @Autowired
  CatalogService catalogs;

  @Autowired
  PlanCache cache;
  @Autowired
  StripeCustomers customers;
  @Autowired
  StripeEventsService stripeEvents;

  private final Map<String, String> tokens = new HashMap<>();
  private final Map<String, Integer> ids = new HashMap<>();
  private final Map<String, String> family = new HashMap<>();
  private final List<Long> made = new ArrayList<>();
  private int lastStatus;

  /** Runs before `StripeHooks` takes the sandbox's key away: the accounts go, and their Stripe customers with them. */
  @After(value = "@stripe", order = 100)
  public void eraseMade() throws Exception {
    for (long id : made) send("DELETE", Routes.ADMIN_USERS + "?id=" + id, null, null, true);
    made.clear();
  }

  @Given("родина {string} має Family з оплатою {string}")
  public void hasFamily(String email, String period) throws Exception {
    makeFamily(email, period, false);
  }

  /** Family paid for at once — Stripe's test card, no trial: its first invoice is paid. */
  @Given("родина {string} має оплачену Family з оплатою {string}")
  public void hasPaidFamily(String email, String period) throws Exception {
    makeFamily(email, period, true);
  }

  private void makeFamily(String email, String period, boolean paid) throws Exception {
    makeFamily(email, period, paid, PAID_PLAN);
  }

  private void makeFamily(String email, String period, boolean paid, String planId) throws Exception {
    JsonNode in = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email, AccountFields.CREATE, true), null, false);
    tokens.put(email, in.get("token").asText());
    int id = in.at("/user/id").asInt();
    ids.put(email, id);
    made.add((long) id);
    // Basic first: the family's Stripe customer is made with it, as in the cabinet.
    send("POST", Routes.BILLING_CHOOSE, Map.of(Fields.PLAN, "free"), tokens.get(email), false);
    String customer = customers.customerOf(id, billing.mode());
    assertNotNull(customer, "Basic made the family's customer");
    // The region Basic was made in: no country is known here, so the catalogue's fallback — one currency per customer.
    Catalog.View view = catalogs.catalog();
    String region = view.regions().stream().filter(Catalog.Region::fallback).findFirst().orElseThrow().id();
    Catalog.Order order = Catalog.order(view, planId, region, Wire.of(BillingPeriod.class, period), planId.equals(PAID_PLAN) ? CHILDREN : CatalogProducts.childrenIncluded(view, planId)).order();
    assertNotNull(order, "Stripe's sandbox has the paid plan's price");
    SubscriptionCreateParams.Builder create = SubscriptionCreateParams.builder()
        .setCustomer(customer)
        .addItem(SubscriptionCreateParams.Item.builder().setPrice(order.planPriceId()).setQuantity(1L).build())
        .putMetadata("parent", String.valueOf(id));
    if (paid) {
      PaymentMethod card = billing.client().v1().paymentMethods().attach("pm_card_visa", PaymentMethodAttachParams.builder().setCustomer(customer).build());
      create.setDefaultPaymentMethod(card.getId());
    } else {
      create.setTrialPeriodDays(TRIAL_DAYS);
    }
    Subscription trial = billing.client().v1().subscriptions().create(create.build());
    if (paid) assertEquals("active", trial.getStatus(), "the test card paid the first invoice");
    family.put(email, trial.getId());
    cache.forget(customer);
    assertEquals(planId.equals(PAID_PLAN) ? "family" : "basic", me(email).get(BillingFields.ACCESS).asText());
  }

  @When("родина {string} скасовує підписку з причиною {string}")
  public void cancels(String email, String reason) throws Exception {
    send("PUT", Routes.BILLING_SUBSCRIPTION, Map.of(BillingFields.CANCEL, true, BillingFields.REASON, reason, BillingFields.THEN, AfterCancel.NONE.wire()), tokens.get(email), false);
    assertEquals(200, lastStatus, "the cancellation is taken");
  }

  private JsonNode lastAnswer;

  @When("родина {string} скасовує підписку з причиною {string} і видаляє дитину {string}")
  public void goesDown(String email, String reason, String name) throws Exception {
    send("PUT", Routes.BILLING_SUBSCRIPTION,
        Map.of(BillingFields.CANCEL, true, BillingFields.REASON, reason, BillingFields.THEN, AfterCancel.FREE.wire(), BillingFields.CHILDREN_TO_REMOVE, List.of(idOf(email, name))),
        tokens.get(email), false);
    assertEquals(200, lastStatus, "the switch to Basic is taken");
  }

  @When("родина {string} скасовує підписку і просить видалити чужу дитину")
  public void asksToRemoveAnother(String email) throws Exception {
    lastAnswer = send("PUT", Routes.BILLING_SUBSCRIPTION,
        Map.of(BillingFields.CANCEL, true, BillingFields.REASON, "other", BillingFields.THEN, AfterCancel.FREE.wire(), BillingFields.CHILDREN_TO_REMOVE, List.of("someone-elses-child")),
        tokens.get(email), false);
  }

  @Then("відповідь — {string}")
  public void answerIs(String error) {
    assertEquals(error, lastAnswer.path(Fields.ERROR).asText(), lastAnswer.toString());
  }

  @When("родина {string} відновлює підписку")
  public void resumes(String email) throws Exception {
    send("PUT", Routes.BILLING_SUBSCRIPTION, Map.of(BillingFields.CANCEL, false), tokens.get(email), false);
    assertEquals(200, lastStatus, "the subscription is kept");
    assertTrue(!me(email).at("/" + Fields.PLAN + "/" + BillingFields.CANCEL_AT_PERIOD_END).asBoolean(), "it renews again");
  }

  @Then("Family родини {string} очікує скасування, після нього — {string}")
  public void pendingCancel(String email, String after) throws Exception {
    JsonNode plan = me(email).path(Fields.PLAN);
    assertTrue(plan.path(BillingFields.CANCEL_AT_PERIOD_END).asBoolean(), "Family is set to end with its period");
    assertEquals(after, plan.path(BillingFields.AFTER_CANCEL).asText());
    assertTrue(plan.path(BillingFields.TRIAL_END).isTextual() || plan.path(BillingFields.PERIOD_END).isTextual(), "the day it ends is known");
  }

  @Then("у Stripe Family родини {string} закінчиться з кінцем періоду з причиною {string}")
  public void endsWithPeriod(String email, String reason) throws Exception {
    Subscription subscription = billing.client().v1().subscriptions().retrieve(family.get(email), SubscriptionRetrieveParams.builder().build());
    assertTrue(!"canceled".equals(subscription.getStatus()), "Family still works until the end of its period");
    assertTrue(Boolean.TRUE.equals(subscription.getCancelAtPeriodEnd()), "and ends with it");
    assertEquals(reason, subscription.getCancellationDetails().getFeedback());
  }

  /**
   * The period is over: the subscription ends in Stripe, and Stripe's `customer.subscription.deleted` reaches the API —
   * sent here, signed with a webhook secret of the test's own, as Stripe would send it.
   */
  @When("Family родини {string} закінчується")
  public void familyEnds(String email) throws Exception {
    webhook("customer.subscription.deleted", billing.client().v1().subscriptions().cancel(family.get(email)));
    cache.forget(customers.customerOf(ids.get(email), billing.mode()));
  }

  /** An event of Stripe's about a subscription, signed as Stripe signs it. */
  private void webhook(String type, Subscription subscription) throws Exception {
    String previous = com.pulsarkids.api.common.env.Env.get("STRIPE_WEBHOOK_SECRET");
    String secret = "whsec_bdd_cancel";
    com.pulsarkids.api.common.env.Env.set("STRIPE_WEBHOOK_SECRET", secret);
    try {
      String payload = "{\"id\":\"evt_" + System.nanoTime() + "\",\"object\":\"event\",\"api_version\":\"" + com.stripe.Stripe.API_VERSION
          + "\",\"type\":\"" + type + "\",\"data\":{\"object\":" + subscription.toJson() + "}}";
      long at = System.currentTimeMillis() / 1000;
      String signature = "t=" + at + ",v1=" + com.stripe.net.Webhook.Util.computeHmacSha256(secret, at + "." + payload);
      HttpResponse<String> res = HTTP.send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + Routes.BILLING_WEBHOOK))
          .header("Content-Type", "application/json")
          .header(Headers.STRIPE_SIGNATURE, signature)
          .POST(HttpRequest.BodyPublishers.ofString(payload))
          .build(), HttpResponse.BodyHandlers.ofString());
      assertEquals(200, res.statusCode(), res.body());
    } finally {
      com.pulsarkids.api.common.env.Env.set("STRIPE_WEBHOOK_SECRET", previous);
    }
  }

  // ---- Down to a lower plan (plan-change.feature) ----------------------------------------------------------------

  private void moveDown(String email, String period, List<String> remove) throws Exception {
    lastAnswer = send("PUT", Routes.BILLING_SUBSCRIPTION,
        Map.of(Fields.PLAN, "basic", Fields.PERIOD, period, BillingFields.CHILDREN_TO_REMOVE, remove), tokens.get(email), false);
  }

  @When("родина {string} переходить на Базовий з оплатою {string} і видаляє дитину {string}")
  public void goesToBasic(String email, String period, String name) throws Exception {
    moveDown(email, period, List.of(idOf(email, name)));
    assertEquals(200, lastStatus, lastAnswer.toString());
  }

  @When("родина {string} переходить на Базовий з оплатою {string}")
  public void goesToBasic(String email, String period) throws Exception {
    moveDown(email, period, List.of());
    assertEquals(200, lastStatus, lastAnswer.toString());
  }

  @When("родина {string} просить Базовий, не вибравши, кого видалити")
  public void asksBasic(String email) throws Exception {
    moveDown(email, "month", List.of());
  }

  @Then("родина {string} чекає на Базовий з оплатою {string}")
  public void waitsForBasic(String email, String period) throws Exception {
    JsonNode plan = me(email).path(Fields.PLAN);
    assertEquals("basic", plan.at("/change/tier").asText(), plan.toString());
    assertEquals(period, plan.at("/change/period").asText());
    assertEquals(plan.path(BillingFields.PERIOD_END).asText(), plan.at("/change/at").asText(), "it begins when the period paid for ends");
    Subscription subscription = billing.client().v1().subscriptions().retrieve(family.get(email));
    assertTrue(subscription.getDiscounts() == null || subscription.getDiscounts().isEmpty());
    assertEquals(1, billing.client().v1().invoices().list(com.stripe.param.InvoiceListParams.builder().setSubscription(family.get(email)).build()).getData().size(), "nothing is charged for choosing it");
  }

  @Then("родина {string} не чекає на інший план")
  public void waitsForNothing(String email) throws Exception {
    assertTrue(me(email).at("/plan/change").isNull(), "the plan stays");
  }

  /** The current phase of the schedule ends now; what Stripe would say of it reaches the API. */
  @When("в родини {string} настає день переходу")
  public void dayOfChange(String email) throws Exception {
    var schedules = billing.client().v1().subscriptionSchedules();
    String id = billing.client().v1().subscriptions().retrieve(family.get(email)).getSchedule();
    var phases = schedules.retrieve(id).getPhases();
    var next = phases.get(1);
    var update = com.stripe.param.SubscriptionScheduleUpdateParams.builder()
        .setProrationBehavior(com.stripe.param.SubscriptionScheduleUpdateParams.ProrationBehavior.NONE)
        .addPhase(com.stripe.param.SubscriptionScheduleUpdateParams.Phase.builder()
            .setStartDate(phases.get(0).getStartDate())
            .setEndDate(com.stripe.param.SubscriptionScheduleUpdateParams.Phase.EndDate.NOW)
            .addItem(com.stripe.param.SubscriptionScheduleUpdateParams.Phase.Item.builder().setPrice(phases.get(0).getItems().get(0).getPrice()).setQuantity(1L).build())
            .build())
        .addPhase(com.stripe.param.SubscriptionScheduleUpdateParams.Phase.builder()
            .addItem(com.stripe.param.SubscriptionScheduleUpdateParams.Phase.Item.builder().setPrice(next.getItems().get(0).getPrice()).setQuantity(1L).build())
            .setDuration(com.stripe.param.SubscriptionScheduleUpdateParams.Phase.Duration.builder().setInterval(com.stripe.param.SubscriptionScheduleUpdateParams.Phase.Duration.Interval.MONTH).setIntervalCount(1L).build())
            .setBillingCycleAnchor(com.stripe.param.SubscriptionScheduleUpdateParams.Phase.BillingCycleAnchor.valueOf(next.getBillingCycleAnchor().toUpperCase()))
            .setProrationBehavior(com.stripe.param.SubscriptionScheduleUpdateParams.Phase.ProrationBehavior.NONE)
            .putAllMetadata(next.getMetadata())
            .build())
        .build();
    schedules.update(id, update);
    webhook("customer.subscription.updated", billing.client().v1().subscriptions().retrieve(family.get(email)));
    cache.forget(customers.customerOf(ids.get(email), billing.mode()));
  }

  @Then("Базовий родини {string} оплачено")
  public void basicPaid(String email) throws Exception {
    var invoices = billing.client().v1().invoices().list(com.stripe.param.InvoiceListParams.builder().setSubscription(family.get(email)).build()).getData();
    assertEquals(2, invoices.size(), "Family's invoice and Basic's");
    assertTrue(invoices.get(0).getTotal() > 0 && invoices.get(0).getTotal() < invoices.get(1).getTotal(), "a month of Basic after a year of Family");
    assertTrue(billing.client().v1().subscriptions().retrieve(family.get(email)).getSchedule() == null, "the subscription goes on by itself");
  }

  // ---- The children: deleted only marked; the admin panel sees and restores them --------------------------------

  /** The children the family has saved, in order: name → the child as a save sends it. */
  private final Map<String, Map<String, Map<String, Object>>> saved = new HashMap<>();

  /** A child of the family: its id and nickname made of the family and the name, the same in every step. */
  private static Map<String, Object> child(String email, String name, boolean withProgress, String suffix) {
    String id = "k" + Integer.toHexString((email + ":" + name + suffix).hashCode());
    Map<String, Object> made = new HashMap<>();
    made.put(Fields.ID, id);
    made.put(AccountFields.PROFILE, Map.of(Fields.NAME, name, AccountFields.NICKNAME, id, Fields.PIN, "2468"));
    if (withProgress) {
      made.put(Fields.PROGRESS, Map.of("math:add", 4));
      made.put(AccountFields.TASKS_COMPLETED, 7);
    }
    return made;
  }

  private void signedIn(String email) throws Exception {
    if (tokens.containsKey(email)) return;
    JsonNode in = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email, AccountFields.CREATE, true), null, false);
    tokens.put(email, in.get("token").asText());
    ids.put(email, in.at("/user/id").asInt());
  }

  private void save(String email, List<Map<String, Object>> kids) throws Exception {
    JsonNode answer = send("PUT", Routes.STATE, Map.of(Fields.STATE, Map.of(Fields.CHILDREN, kids)), tokens.get(email), false);
    assertEquals(200, lastStatus, answer.toString());
  }

  /** The children the family sees now: name → the child as the server gives it. */
  private Map<String, JsonNode> seen(String email) throws Exception {
    Map<String, JsonNode> found = new java.util.LinkedHashMap<>();
    for (JsonNode kid : send("GET", Routes.STATE, null, tokens.get(email), false).path(Fields.STATE).path(Fields.CHILDREN)) {
      found.put(kid.path(AccountFields.PROFILE).path(Fields.NAME).asText(), kid);
    }
    return found;
  }

  private String idOf(String email, String name) {
    return (String) saved.get(email).get(name).get(Fields.ID);
  }

  @Given("в родини {string} є діти {string} і {string} з прогресом у грі")
  public void hasChildren(String email, String first, String second) throws Exception {
    signedIn(email);
    Map<String, Map<String, Object>> kids = new java.util.LinkedHashMap<>();
    kids.put(first, child(email, first, true, ""));
    kids.put(second, child(email, second, true, ""));
    saved.put(email, kids);
    save(email, new ArrayList<>(kids.values()));
    assertEquals(2, seen(email).size());
  }

  @When("родина {string} додає нову дитину {string}")
  public void addsNewChild(String email, String name) throws Exception {
    save(email, List.of(child(email, name, false, ":new")));
  }

  @Then("родина {string} не бачить жодної дитини")
  public void seesNoChild(String email) throws Exception {
    assertTrue(seen(email).isEmpty(), "the family sees no child after cancelling");
  }

  @Then("родина {string} бачить лише дитину {string}")
  public void seesOnly(String email, String name) throws Exception {
    assertEquals(List.of(name), new ArrayList<>(seen(email).keySet()));
  }

  // ---- Withdrawal from the contract (subscription-withdrawal.feature) ------------------------------------------

  /** What the stand-in for Resend received: the body of each letter sent. */
  private final List<JsonNode> letters = new java.util.concurrent.CopyOnWriteArrayList<>();
  private com.pulsarkids.api.support.BrevoMailStub brevo;
  private final Map<String, String> mailBefore = new HashMap<>();

  /** Letters go to a stand-in for Brevo on this machine for the scenario (`BREVO_ENDPOINT`), never to Brevo itself. */
  private void catchLetters() throws Exception {
    if (brevo != null) return;
    brevo = com.pulsarkids.api.support.BrevoMailStub.start(letters::add, () -> false);
    for (String name : List.of("BREVO_API_KEY", "BREVO_ENDPOINT")) mailBefore.put(name, com.pulsarkids.api.common.env.Env.get(name));
    com.pulsarkids.api.common.env.Env.set("BREVO_API_KEY", "xkeysib-test");
    com.pulsarkids.api.common.env.Env.set("BREVO_ENDPOINT", brevo.endpoint());
  }

  @After(value = "@stripe", order = 200)
  public void stopCatchingLetters() {
    if (brevo == null) return;
    brevo.stop();
    brevo = null;
    mailBefore.forEach(com.pulsarkids.api.common.env.Env::set);
    mailBefore.clear();
  }

  // ---- The owner's gift (admin-gift.feature) --------------------------------------------------------------------

  @Given("родина {string} на Безкоштовному")
  public void onBasic(String email) throws Exception {
    signedIn(email);
    made.add((long) ids.get(email));
    send("POST", Routes.BILLING_CHOOSE, Map.of(Fields.PLAN, "free"), tokens.get(email), false);
    assertEquals("free", me(email).get(BillingFields.ACCESS).asText());
  }

  @When("власник змінює план родини {string} на {string}")
  public void ownerSetsPlan(String email, String plan) throws Exception {
    setPlan(email, plan, false);
  }

  @When("власник підтверджує, що клієнта попереджено")
  public void ownerToldThem() throws Exception {
    setPlan(setFor, setTo, true);
  }

  @Then("адмінка просить підтвердити, що клієнта попереджено, і план не змінено")
  public void noticeRequired() throws Exception {
    assertEquals("paid_subscription_requires_notice", lastAnswer.path(Fields.ERROR).asText(), lastAnswer.toString());
    assertEquals("family", me(setFor).get(BillingFields.ACCESS).asText());
  }

  @Then("купити {string} батьки не можуть")
  public void notForSale(String plan) throws Exception {
    JsonNode plans = send("GET", Routes.BILLING_PLANS, null, null, false).get(Fields.PLANS);
    for (JsonNode one : plans) assertTrue(!TIERS.get(plan).equals(one.path(Fields.TIER).asText()), plan + " is not offered");
  }

  private static final Map<String, String> TIERS = Map.of("Безкоштовний", "free", "Базовий", "basic", "Сімейний", "family", "Максимальний", "max");
  private String setFor;
  private String setTo;

  private void setPlan(String email, String plan, boolean told) throws Exception {
    setFor = email;
    setTo = plan;
    lastAnswer = send("PUT", Routes.ADMIN_USERS, Map.of(AccountFields.PARENT_ID, ids.get(email), Fields.PLAN, TIERS.get(plan), AccountFields.TOLD, told), null, true);
    cache.forget(customers.customerOf(ids.get(email), billing.mode()));
  }

  // ---- Free months the owner gives (admin-gift.feature) --------------------------------------------------------

  /** When the family was to be paid for before the gift. */
  private java.time.Instant paidBefore;

  @Given("родина {string} має {string} з оплатою {string}")
  public void hasPlan(String email, String plan, String period) throws Exception {
    makeFamily(email, period, true, TIERS.get(plan).equals("basic") ? "pulsar_basic" : PAID_PLAN);
  }

  private void goesToFree(String email) throws Exception {
    send("PUT", Routes.BILLING_SUBSCRIPTION, Map.of(BillingFields.CANCEL, true, BillingFields.REASON, "other", BillingFields.THEN, AfterCancel.FREE.wire()), tokens.get(email), false);
    assertEquals(200, lastStatus);
  }

  @When("власник дарує родині {string} {int} міс.")
  public void ownerGives(String email, int months) throws Exception {
    JsonNode plan = me(email).path(Fields.PLAN);
    String field = "trialing".equals(plan.path(Fields.STATUS).asText()) ? BillingFields.TRIAL_END : BillingFields.PERIOD_END;
    if (plan.hasNonNull(field)) paidBefore = java.time.Instant.parse(plan.path(field).asText());
    lastAnswer = send("PUT", Routes.ADMIN_USERS, Map.of(AccountFields.PARENT_ID, ids.get(email), AccountFields.GIFT_MONTHS, months), null, true);
  }

  @Then("наступна оплата родини {string} — на {int} міс. пізніше за повною ціною")
  public void paidLater(String email, int months) throws Exception {
    assertEquals(200, lastStatus, lastAnswer.toString());
    assertEquals("free_months", lastAnswer.at("/" + AccountFields.BILLING + "/" + BillingFields.GIFT).asText());
    JsonNode plan = me(email).path(Fields.PLAN);
    java.time.Instant until = paidBefore.atZone(java.time.ZoneOffset.UTC).plusMonths(months).toInstant();
    assertEquals(until, java.time.Instant.parse(plan.path(BillingFields.GIFT_UNTIL).asText()));
    JsonNode payments = plan.path(BillingFields.PAYMENTS);
    assertEquals(until, java.time.Instant.parse(payments.at("/" + Fields.NEXT + "/" + Fields.AT).asText()));
    assertTrue(payments.path(BillingFields.FULL).asLong() > 0);
    assertEquals(payments.path(BillingFields.FULL).asLong(), payments.at("/" + Fields.NEXT + "/" + Fields.AMOUNT).asLong());
  }

  @Then("подарунок відхилено з {string}")
  public void giftRefused(String error) {
    assertEquals(error, lastAnswer.path(Fields.ERROR).asText(), lastAnswer.toString());
  }

  @Then("залишок оплаченого Базового родини {string} повертається на баланс, коли починається Сімейний")
  public void remainderKept(String email) throws Exception {
    String customer = customers.customerOf(ids.get(email), billing.mode());
    Subscription basic = billing.client().v1().subscriptions().retrieve(family.get(email));
    long paid = billing.client().v1().invoices().list(com.stripe.param.InvoiceListParams.builder().setSubscription(basic.getId()).build()).getData().stream()
        .mapToLong((i) -> i.getAmountPaid() == null ? 0 : i.getAmountPaid()).sum();
    assertTrue(paid > 0, "Basic was paid for");
    // Family as its checkout makes it: the webhook of a completed checkout ends the plan before it.
    Catalog.View view = catalogs.catalog();
    Catalog.Order order = Catalog.order(view, PAID_PLAN, CatalogPrices.regionOf(CatalogPrices.priceById(view, basic.getItems().getData().get(0).getPrice().getId())), BillingPeriod.MONTH, CHILDREN).order();
    Subscription up = billing.client().v1().subscriptions().create(SubscriptionCreateParams.builder().setCustomer(customer)
        .setDefaultPaymentMethod(basic.getDefaultPaymentMethod())
        .addItem(SubscriptionCreateParams.Item.builder().setPrice(order.planPriceId()).setQuantity(1L).build()).build());
    com.stripe.model.checkout.Session done = com.stripe.net.ApiResource.GSON.fromJson(
        "{\"client_reference_id\":\"" + ids.get(email) + "\",\"customer\":\"" + customer + "\",\"subscription\":\"" + up.getId() + "\",\"livemode\":false}", com.stripe.model.checkout.Session.class);
    stripeEvents.checkoutCompleted(done);
    long balance = billing.client().v1().customers().retrieve(customer, CustomerRetrieveParams.builder().build()).getBalance();
    assertTrue(-balance > paid * 0.99 && -balance <= paid, "the whole paid time ahead, less a moment: " + balance + " of " + paid);
    assertEquals("canceled", billing.client().v1().subscriptions().retrieve(basic.getId()).getStatus());
  }

  @When("родина {string} скасовує план під час подарунка")
  public void cancelsGifted(String email) throws Exception {
    goesToFree(email);
  }

  @Then("план родини {string} діє до кінця подарунка")
  public void worksToTheGiftsEnd(String email) throws Exception {
    JsonNode plan = me(email).path(Fields.PLAN);
    assertTrue(plan.path(BillingFields.CANCEL_AT_PERIOD_END).asBoolean());
    Subscription subscription = billing.client().v1().subscriptions().retrieve(family.get(email));
    assertEquals(java.time.Instant.parse(plan.path(BillingFields.GIFT_UNTIL).asText()).getEpochSecond(), subscription.getCancelAt());
  }

  @When("нова родина {string} реєструється")
  public void newFamily(String email) throws Exception {
    signedIn(email);
    made.add((long) ids.get(email));
  }

  @Given("родина {string} щойно зареєструвалась")
  public void justSignedUp(String email) throws Exception {
    signedIn(email);
    made.add((long) ids.get(email));
  }

  @Then("родина {string} може відмовитися від договору до дати на 14 днів пізніше початку")
  public void mayWithdraw(String email) throws Exception {
    JsonNode plan = me(email).path(Fields.PLAN);
    java.time.Instant started = java.time.Instant.parse(plan.path(Fields.STARTED_AT).asText());
    java.time.Instant until = java.time.Instant.parse(plan.path(BillingFields.WITHDRAW_UNTIL).asText());
    assertEquals(started.plus(java.time.Duration.ofDays(14)), until);
  }

  /** The withdrawal as the cabinet sends it; what came back is kept for the steps after. */
  private JsonNode withdrawn;

  @When("родина {string} відмовляється від договору")
  public void withdraws(String email) throws Exception {
    catchLetters();
    lastAnswer = send("POST", Routes.BILLING_WITHDRAWAL, Map.of(), tokens.get(email), false);
    withdrawn = lastAnswer;
  }

  @Then("у Stripe Family родини {string} закінчено одразу")
  public void endedAtOnce(String email) throws Exception {
    assertEquals(200, lastStatus, String.valueOf(withdrawn));
    Subscription subscription = billing.client().v1().subscriptions().retrieve(family.get(email), SubscriptionRetrieveParams.builder().build());
    assertEquals("canceled", subscription.getStatus(), "a withdrawal ends Family at once");
    assertTrue(subscription.getMetadata().containsKey("withdrawn_at"), "Stripe keeps when it was withdrawn from");
  }

  @Then("родині {string} нічого не повернуто, бо нічого не сплачено")
  public void nothingToRefund(String email) {
    assertTrue(withdrawn.path(BillingFields.REFUNDED).isNull(), "a trial paid nothing: " + withdrawn);
  }

  @Then("родині {string} повернуто сплачене за вирахуванням використаних днів")
  public void refunded(String email) throws Exception {
    long amount = withdrawn.path(BillingFields.REFUNDED).path(Fields.AMOUNT).asLong();
    var invoices = billing.client().v1().invoices().list(com.stripe.param.InvoiceListParams.builder().setSubscription(family.get(email)).build()).getData();
    long paid = invoices.stream().mapToLong((i) -> i.getAmountPaid() == null ? 0 : i.getAmountPaid()).sum();
    assertTrue(paid > 0, "the test card paid the first invoice");
    assertTrue(amount > 0 && amount <= paid, "refunded " + amount + " of " + paid + " — what is paid, less the days used");
    var refunds = billing.client().v1().refunds().list(com.stripe.param.RefundListParams.builder().setLimit(100L).build()).getData();
    assertTrue(refunds.stream().anyMatch((r) -> r.getAmount() == amount && "withdrawal".equals(r.getMetadata().get("reason"))), "the refund is in Stripe");
  }

  @Then("акаунта родини {string} більше немає, разом з дітьми")
  public void accountGone(String email) throws Exception {
    for (JsonNode account : send("GET", Routes.ADMIN_USERS, null, null, true).path(Fields.ACCOUNTS)) {
      assertTrue(account.path(Fields.ID).asInt() != ids.get(email), "the account is erased whole");
    }
    if (saved.containsKey(email)) assertTrue(childLogin(email, saved.get(email).keySet().iterator().next()) >= 400, "its children no longer sign in");
  }

  @Then("родині {string} надіслано лист-підтвердження відмови з датою й часом")
  public void receiptSent(String email) {
    JsonNode letter = letters.stream().filter((l) -> l.path("to").path(0).asText().equals(email)).findFirst().orElseThrow(() -> new AssertionError("no receipt was sent to " + email));
    assertEquals("WITHDRAWAL-receipt", letter.path("template").path("id").asText(), "the Brevo template of the receipt: " + letter);
    JsonNode vars = letter.path("template").path("variables");
    assertEquals(email, vars.path("USER_EMAIL").asText());
    assertTrue(vars.path("RECEIVED_AT").asText().contains("UTC"), "the date and the time it was received");
    assertTrue(!vars.path("CONTRACT").asText().isBlank(), "which contract");
  }

  @Then("родина {string} бачить дітей {string} і {string}")
  public void seesBoth(String email, String first, String second) throws Exception {
    assertEquals(java.util.Set.of(first, second), seen(email).keySet());
  }

  @Then("у дитини {string} родини {string} немає прогресу")
  public void hasNoProgress(String name, String email) throws Exception {
    assertEquals(0, seen(email).get(name).path(Fields.PROGRESS).size(), "a new child starts from nothing");
  }

  private int childLogin(String email, String name) throws Exception {
    send("POST", Routes.AUTH_CHILD_LOGIN, Map.of("identifier", idOf(email, name), "pin", "2468"), null, false);
    return lastStatus;
  }

  @Then("дитина {string} родини {string} більше не може увійти")
  public void cannotSignIn(String name, String email) throws Exception {
    assertTrue(childLogin(email, name) >= 400, "a deleted child does not sign in");
  }

  /** Read in the admin panel, which lists every child row the database has: none of the family's is left. */
  @Then("дітей родини {string} більше немає в базі")
  public void childrenErased(String email) throws Exception {
    for (JsonNode account : send("GET", Routes.ADMIN_USERS, null, null, true).path(Fields.ACCOUNTS)) {
      if (account.path(Fields.ID).asInt() == ids.get(email)) {
        assertEquals(0, account.path(Fields.CHILDREN).size(), "the children are deleted for good, not kept");
        return;
      }
    }
    throw new AssertionError("the admin panel does not list the account " + email);
  }

  @When("родина {string} бере знижку, щоб залишитися")
  public void takesDiscount(String email) throws Exception {
    send("POST", Routes.BILLING_RETENTION, Map.of(), tokens.get(email), false);
    assertEquals(200, lastStatus, "the discount is given");
  }

  @Then("план родини {string} — {string}")
  public void planIs(String email, String access) throws Exception {
    assertEquals(access, me(email).get(BillingFields.ACCESS).asText());
  }

  @Then("родині {string} нічого не повернуто")
  public void nothingRefunded(String email) throws Exception {
    Customer customer = billing.client().v1().customers().retrieve(customers.customerOf(ids.get(email), billing.mode()), CustomerRetrieveParams.builder().build());
    assertEquals(0L, customer.getBalance() == null ? 0L : customer.getBalance(), "no credit for the days left");
  }

  @Then("наступна оплата родини {string} — зі знижкою {int}%")
  public void discounted(String email, int percent) throws Exception {
    Subscription subscription = billing.client().v1().subscriptions().retrieve(family.get(email),
        SubscriptionRetrieveParams.builder().addExpand("discounts.source.coupon").build());
    boolean found = false;
    for (Discount discount : subscription.getDiscountObjects()) {
      var coupon = discount.getSource() == null ? null : discount.getSource().getCouponObject();
      if (coupon != null && coupon.getPercentOff() != null && coupon.getPercentOff().intValue() == percent && "once".equals(coupon.getDuration())) found = true;
    }
    assertTrue(found, "the discount to stay is on the subscription, for the next payment only");
    assertTrue(me(email).at("/" + Fields.PLAN + "/" + BillingFields.RETENTION_TAKEN).asBoolean());
  }

  @Then("вдруге родина {string} знижки не отримує")
  public void notTwice(String email) throws Exception {
    JsonNode answer = send("POST", Routes.BILLING_RETENTION, Map.of(), tokens.get(email), false);
    assertEquals(409, lastStatus);
    assertEquals("retention_taken", answer.get("error").asText());
  }

  // ---------------------------------------------------------------------------

  private JsonNode me(String email) throws Exception {
    return send("GET", Routes.BILLING_ME, null, tokens.get(email), false);
  }

  private JsonNode send(String method, String path, Object body, String token, boolean asOwner) throws Exception {
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
        .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(Json.write(body)));
    if (body != null) request.header("Content-Type", "application/json");
    if (token != null) request.header("Authorization", "Bearer " + token);
    if (asOwner) request.header(Headers.ADMIN_KEY, TestEnv.ADMIN_KEY);
    HttpResponse<String> res = HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString());
    lastStatus = res.statusCode();
    return res.body().isEmpty() ? Json.object() : Json.parse(res.body());
  }
}
