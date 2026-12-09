package com.pulsarkids.api.bdd;

import com.pulsarkids.api.core.billing.CatalogCoupons;
import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.model.account.AccountFields;
import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.model.marketing.MarketingFields;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.http.Headers;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.billing.OfferChoice;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.billing.stripe.PlanCache;
import com.pulsarkids.api.service.billing.stripe.StripeCustomers;
import com.pulsarkids.api.support.TestEnv;
import com.stripe.model.Discount;
import com.stripe.model.Subscription;
import com.stripe.model.SubscriptionItem;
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
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;

/**
 * The steps of the three storefronts of docs/specs/features/showcase-offers.feature (@api @stripe): the site, an
 * account with no plan or on Basic, an account with a paid plan — each served its own showcase by the API, and an
 * account with a paid plan given its storefront's coupon when it switches to another period. Against Stripe's sandbox;
 * a family's Family is made straight in Stripe as a trial. Every account made is deleted after the scenario, with its
 * Stripe customer; the showcase itself is put back by `ShowcaseSteps`.
 */
public class AudienceSteps {
  private static final HttpClient HTTP = HttpClient.newHttpClient();
  private static final String PAID_PLAN = "pulsar_family";
  private static final int CHILDREN = 3;
  private static final long TRIAL_DAYS = 7;
  /** The audiences as the scenarios name them. */
  private static final Map<String, String> AUDIENCES = Map.of("сайт", Fields.SITE, "без плану", MarketingFields.NEWCOMERS, "з платним планом", MarketingFields.MEMBERS);
  private static final Map<String, String> THEMES = Map.of("Classic", "classic", "Black Friday", "black_friday");
  private static final Map<String, String> CHOICES = Map.of("вимкнено", "off", "без знижки", "plain", "звичайна", "standard", "акційна", "promo");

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

  private final Map<String, String> tokens = new HashMap<>();
  private final Map<String, Integer> ids = new HashMap<>();
  private final Map<String, String> family = new HashMap<>();
  private final List<Long> made = new ArrayList<>();
  private int lastStatus;
  private JsonNode last;

  /** Runs before `StripeHooks` takes the sandbox's key away: the accounts go, and their Stripe customers with them. */
  @After(value = "@stripe", order = 100)
  public void eraseMade() throws Exception {
    for (long id : made) send("DELETE", Routes.ADMIN_USERS + "?id=" + id, null, null, true);
    made.clear();
  }

  // ---- The owner ------------------------------------------------------------------------------------------------

  @Given("власник задав вітрині {string} тему {string} і пропозиції {string} для місяця й {string} для року")
  public void storefront(String audience, String theme, String month, String year) throws Exception {
    JsonNode view = send("GET", Routes.ADMIN_SHOWCASE, null, null, true);
    assertEquals(200, lastStatus, view.toString());
    ObjectNode base = ((ObjectNode) view.get(MarketingFields.BASE)).deepCopy();
    ObjectNode part = (ObjectNode) base.get(AUDIENCES.get(audience));
    part.put(MarketingFields.THEME, THEMES.get(theme));
    part.put(Fields.TICKER, "black_friday".equals(THEMES.get(theme)));
    part.put(Fields.MONTH, CHOICES.get(month));
    part.put(Fields.YEAR, CHOICES.get(year));
    ObjectNode body = Json.object();
    body.set(MarketingFields.BASE, base);
    JsonNode saved = send("PUT", Routes.ADMIN_SHOWCASE, body, null, true);
    assertEquals(200, lastStatus, saved.toString());
  }

  // ---- The families ---------------------------------------------------------------------------------------------

  @Given("родина {string} на «Базовому»")
  public void onBasic(String name) throws Exception {
    signUp(name);
    send("POST", Routes.BILLING_CHOOSE, Map.of(Fields.PLAN, "free"), tokens.get(name), false);
    assertEquals("free", me(name).get(BillingFields.ACCESS).asText());
  }

  @Given("родина {string} має «Сімейний» помісячно")
  public void hasFamilyMonthly(String name) throws Exception {
    onBasic(name);
    int id = ids.get(name);
    String customer = customers.customerOf(id, billing.mode());
    assertNotNull(customer, "Basic made the family's customer");
    Catalog.View view = catalogs.catalog();
    String region = view.regions().stream().filter(Catalog.Region::fallback).findFirst().orElseThrow().id();
    Catalog.Order order = Catalog.order(view, PAID_PLAN, region, BillingPeriod.MONTH, CHILDREN).order();
    assertNotNull(order, "Stripe's sandbox has the monthly price");
    Subscription made = billing.client().v1().subscriptions().create(SubscriptionCreateParams.builder()
        .setCustomer(customer)
        .addItem(SubscriptionCreateParams.Item.builder().setPrice(order.planPriceId()).setQuantity(1L).build())
        .setTrialPeriodDays(TRIAL_DAYS)
        .putMetadata("parent", String.valueOf(id))
        .build());
    family.put(name, made.getId());
    cache.forget(customer);
    assertEquals("family", me(name).get(BillingFields.ACCESS).asText());
  }

  @When("родина {string} переходить на річну оплату")
  public void toYear(String name) throws Exception {
    last = send("PUT", Routes.BILLING_SUBSCRIPTION, Map.of(Fields.PERIOD, BillingPeriod.YEAR.wire()), tokens.get(name), false);
  }

  // ---- What each one sees ---------------------------------------------------------------------------------------

  @Then("відвідувач сайту бачить тему {string} без промо-стрічки і знижку на перший місяць {int}%")
  public void siteSees(String theme, int percent) throws Exception {
    JsonNode plans = plans(null);
    assertLook(plans, theme, false);
    assertEquals(percent, paid(plans).at("/" + BillingFields.INTRO + "/month/" + BillingFields.PERCENT).asInt(), plans.toString());
  }

  @Then("родина {string} бачить тему {string} з промо-стрічкою і знижку на перший місяць {int}%")
  public void seesMonth(String name, String theme, int percent) throws Exception {
    JsonNode plans = plans(name);
    assertLook(plans, theme, true);
    assertEquals(percent, paid(plans).at("/" + BillingFields.INTRO + "/month/" + BillingFields.PERCENT).asInt(), plans.toString());
  }

  @Then("родина {string} бачить тему {string} з промо-стрічкою і знижку на перший рік {int}%")
  public void seesYear(String name, String theme, int percent) throws Exception {
    JsonNode plans = plans(name);
    assertLook(plans, theme, true);
    assertEquals(percent, paid(plans).at("/" + BillingFields.INTRO + "/year/" + BillingFields.PERCENT).asInt(), plans.toString());
  }

  @Then("родина {string} бачить тему {string} без промо-стрічки і без знижок на старт")
  public void seesNoOffer(String name, String theme) throws Exception {
    JsonNode plans = plans(name);
    assertLook(plans, theme, false);
    JsonNode intro = paid(plans).path(BillingFields.INTRO);
    assertTrue(intro.isMissingNode() || intro.isEmpty(), "no discount on either period: " + intro);
  }

  @Then("підписка родини {string} у Stripe річна з купоном акції на рік")
  public void yearlyWithCoupon(String name) throws Exception {
    assertEquals(200, lastStatus, last.toString());
    Subscription subscription = billing.client().v1().subscriptions().retrieve(family.get(name),
        SubscriptionRetrieveParams.builder().addExpand("discounts").build());
    for (SubscriptionItem item : subscription.getItems().getData()) {
      assertEquals("year", item.getPrice().getRecurring().getInterval(), "every line is yearly now");
    }
    String coupon = CatalogCoupons.offerCouponId(catalogs.catalog(), PAID_PLAN, BillingPeriod.YEAR, OfferChoice.PROMO);
    assertNotNull(coupon, "the sandbox names the year's season coupon (promo_coupon_year)");
    List<String> on = new ArrayList<>();
    for (Discount discount : subscription.getDiscountObjects() == null ? List.<Discount>of() : subscription.getDiscountObjects()) {
      if (discount.getSource() != null) on.add(discount.getSource().getCoupon());
    }
    assertTrue(on.contains(coupon), "the subscription took " + coupon + ": " + on);
  }

  @Then("перехід відхилено: цей період зараз недоступний")
  public void refused() {
    assertEquals(409, lastStatus, last.toString());
    assertEquals("period_unavailable", last.path(Fields.ERROR).asText());
  }

  // ---------------------------------------------------------------------------------------------------------------

  private void signUp(String name) throws Exception {
    String email = "audience-" + UUID.randomUUID().toString().substring(0, 8) + "@example.com";
    JsonNode in = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email, AccountFields.CREATE, true), null, false);
    assertEquals(200, lastStatus, in.toString());
    tokens.put(name, in.get("token").asText());
    ids.put(name, in.at("/user/id").asInt());
    made.add((long) ids.get(name));
  }

  private void assertLook(JsonNode plans, String theme, boolean ticker) {
    assertEquals(THEMES.get(theme), plans.at("/" + Fields.SHOWCASE + "/" + BillingFields.SITE_THEME).asText(), plans.path(Fields.SHOWCASE).toString());
    assertEquals(ticker, plans.at("/" + Fields.SHOWCASE + "/" + Fields.TICKER + "/" + Fields.ENABLED).asBoolean(), plans.path(Fields.SHOWCASE).toString());
  }

  private JsonNode plans(String name) throws Exception {
    JsonNode plans = send("GET", Routes.BILLING_PLANS, null, name == null ? null : tokens.get(name), false);
    assertEquals(200, lastStatus, plans.toString());
    return plans;
  }

  private static JsonNode paid(JsonNode plans) {
    for (JsonNode plan : plans.get(Fields.PLANS)) if ("family".equals(plan.path(Fields.TIER).asText())) return plan;
    throw new AssertionError("no paid plan: " + plans);
  }

  private JsonNode me(String name) throws Exception {
    return send("GET", Routes.BILLING_ME, null, tokens.get(name), false);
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
