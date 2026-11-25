package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Catalog;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.model.BillingPeriod;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.BillingService;
import com.pulsarkids.api.service.SubscriptionService;
import com.pulsarkids.api.support.TestEnv;
import com.pulsarkids.api.web.Headers;
import com.pulsarkids.api.web.Routes;
import com.stripe.model.Customer;
import com.stripe.model.Discount;
import com.stripe.model.Subscription;
import com.stripe.param.CustomerRetrieveParams;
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
  private static final String PAID_PLAN = "pulsar_family_pro";
  private static final int CHILDREN = 3;
  private static final long TRIAL_DAYS = 7;

  @LocalServerPort
  int port;

  @Autowired
  BillingService billing;

  @Autowired
  SubscriptionService subscriptions;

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
    JsonNode in = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email, Fields.CREATE, true), null, false);
    tokens.put(email, in.get("token").asText());
    int id = in.at("/user/id").asInt();
    ids.put(email, id);
    made.add((long) id);
    // Basic first: the family's Stripe customer is made with it, as in the cabinet.
    send("POST", Routes.BILLING_CHOOSE, Map.of(Fields.PLAN, "free"), tokens.get(email), false);
    String customer = subscriptions.customerOf(id, billing.mode());
    assertNotNull(customer, "Basic made the family's customer");
    // The region Basic was made in: no country is known here, so the catalogue's fallback — one currency per customer.
    Catalog.View view = billing.catalog();
    String region = view.regions().stream().filter(Catalog.Region::fallback).findFirst().orElseThrow().id();
    Catalog.Order order = Catalog.order(view, PAID_PLAN, region, Wire.of(BillingPeriod.class, period), CHILDREN).order();
    assertNotNull(order, "Stripe's sandbox has the paid plan's price");
    Subscription trial = billing.client().v1().subscriptions().create(SubscriptionCreateParams.builder()
        .setCustomer(customer)
        .addItem(SubscriptionCreateParams.Item.builder().setPrice(order.planPriceId()).setQuantity(1L).build())
        .setTrialPeriodDays(TRIAL_DAYS)
        .putMetadata("parent", String.valueOf(id))
        .build());
    family.put(email, trial.getId());
    subscriptions.forget(customer);
    assertEquals("family", me(email).get(Fields.ACCESS).asText());
  }

  @When("родина {string} скасовує підписку з причиною {string}")
  public void cancels(String email, String reason) throws Exception {
    send("PUT", Routes.BILLING_SUBSCRIPTION, Map.of(Fields.CANCEL, true, Fields.REASON, reason), tokens.get(email), false);
    assertEquals(200, lastStatus, "the cancellation is taken");
  }

  @When("родина {string} бере знижку, щоб залишитися")
  public void takesDiscount(String email) throws Exception {
    send("POST", Routes.BILLING_RETENTION, Map.of(), tokens.get(email), false);
    assertEquals(200, lastStatus, "the discount is given");
  }

  @Then("план родини {string} — {string}")
  public void planIs(String email, String access) throws Exception {
    assertEquals(access, me(email).get(Fields.ACCESS).asText());
  }

  @Then("у Stripe Family родини {string} закінчено з причиною {string}")
  public void endedInStripe(String email, String reason) throws Exception {
    Subscription subscription = billing.client().v1().subscriptions().retrieve(family.get(email), SubscriptionRetrieveParams.builder().build());
    assertEquals("canceled", subscription.getStatus(), "Family ends at once, not at the end of its period");
    assertEquals(reason, subscription.getCancellationDetails().getFeedback());
  }

  @Then("родині {string} нічого не повернуто")
  public void nothingRefunded(String email) throws Exception {
    Customer customer = billing.client().v1().customers().retrieve(subscriptions.customerOf(ids.get(email), billing.mode()), CustomerRetrieveParams.builder().build());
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
    assertTrue(me(email).at("/" + Fields.PLAN + "/" + Fields.RETENTION_TAKEN).asBoolean());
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
