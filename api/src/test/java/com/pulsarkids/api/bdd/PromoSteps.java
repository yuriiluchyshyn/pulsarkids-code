package com.pulsarkids.api.bdd;

import com.pulsarkids.api.model.account.AccountFields;
import com.pulsarkids.api.model.billing.BillingFields;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.billing.PromoReward;
import com.pulsarkids.api.promo.PromoFields;
import com.pulsarkids.api.promo.PromoRoutes;
import com.pulsarkids.api.support.StripeSandbox;
import com.pulsarkids.api.support.TestEnv;
import com.pulsarkids.api.http.Headers;
import com.pulsarkids.api.http.Routes;
import com.stripe.StripeClient;
import com.stripe.model.Coupon;
import com.stripe.model.PromotionCode;
import com.stripe.param.CouponCreateParams;
import com.stripe.param.PromotionCodeCreateParams;
import com.stripe.param.PromotionCodeListParams;
import com.stripe.param.PromotionCodeUpdateParams;
import io.cucumber.java.After;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.math.BigDecimal;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.boot.test.web.server.LocalServerPort;

/**
 * The steps of docs/specs/features/promo-codes.feature (@api @stripe): a partner's code is a promotion code of Stripe,
 * made in Stripe's sandbox here as the owner makes it in the Dashboard; the families sign in through the service's own
 * addresses. What a scenario made — codes, coupons, accounts (and their Stripe customers) — goes after it.
 */
public class PromoSteps {
  private static final HttpClient HTTP = HttpClient.newHttpClient();
  /** The rewards as the specification names them. */
  private static final Map<String, PromoReward> REWARDS = Map.of("безкоштовно назавжди", PromoReward.LIFETIME_FREE, "знижка", PromoReward.PERCENT_DISCOUNT);
  private static final String FREE_FOREVER = "FREE_100_FOREVER";

  @LocalServerPort
  int port;

  /** What the last step was answered: a check of a code, or a family's sign-up. */
  private JsonNode answer;
  private final List<String> codes = new ArrayList<>();
  private final List<String> coupons = new ArrayList<>();
  private final List<Long> accounts = new ArrayList<>();

  private static StripeClient stripe() {
    return new StripeClient(StripeSandbox.key());
  }

  @After(value = "@stripe", order = 100)
  public void cleanUp() throws Exception {
    for (String id : codes) stripe().v1().promotionCodes().update(id, PromotionCodeUpdateParams.builder().setActive(false).build());
    for (String id : coupons) stripe().v1().coupons().delete(id);
    for (long id : accounts) send("DELETE", Routes.ADMIN_USERS + "?id=" + id, null, true);
    codes.clear();
    coupons.clear();
    accounts.clear();
  }

  @Given("власник створив у Stripe промокод {string} з нагородою {string}")
  public void ownerMadeReward(String code, String reward) throws Exception {
    make(code, couponOf(reward), null);
  }

  @Given("власник створив у Stripe промокод {string} з нагородою {string} на {int} використання")
  public void ownerMadeLimited(String code, String reward, int uses) throws Exception {
    make(code, couponOf(reward), (long) uses);
  }

  @Given("власник створив у Stripe промокод {string} зі знижкою {int}%")
  public void ownerMadeDiscount(String code, int percent) throws Exception {
    Coupon coupon = stripe().v1().coupons().create(CouponCreateParams.builder().setPercentOff(BigDecimal.valueOf(percent)).setDuration(CouponCreateParams.Duration.ONCE).build());
    coupons.add(coupon.getId());
    make(code, coupon.getId(), null);
  }

  @Given("власник вимкнув у Stripe промокод {string}")
  public void ownerSwitchedOff(String code) throws Exception {
    for (PromotionCode found : stripe().v1().promotionCodes().list(PromotionCodeListParams.builder().setCode(code).setActive(true).build()).getData()) {
      stripe().v1().promotionCodes().update(found.getId(), PromotionCodeUpdateParams.builder().setActive(false).build());
    }
  }

  @When("батьки перевіряють код {string}")
  public void parentsCheck(String code) throws Exception {
    answer = check(code);
  }

  @Then("код дійсний і дає нагороду {string}")
  public void codeGives(String reward) {
    assertTrue(answer.path(PromoFields.VALID).asBoolean(), "the code is valid");
    assertEquals(reward(reward).wire(), answer.path(PromoFields.REWARD).asText(null));
  }

  @Then("код {string} більше не дійсний")
  public void codeNoLongerValid(String code) throws Exception {
    assertFalse(check(code).path(PromoFields.VALID).asBoolean(), code + " is not valid");
  }

  @When("родина {string} реєструється з кодом {string}")
  public void familySignsUp(String email, String code) throws Exception {
    answer = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email, AccountFields.CREATE, true, BillingFields.PROMO, code), false);
    assertTrue(answer.has(BillingFields.PROMO), "the sign-in answers what the code gave");
    accounts.add(answer.at("/user/id").asLong());
  }

  @Then("родина отримує нагороду {string}")
  public void familyGets(String reward) {
    assertEquals(reward(reward).wire(), answer.path(BillingFields.PROMO).asText(null));
  }

  @Then("родина не отримує нагороди")
  public void familyGetsNothing() {
    assertTrue(answer.path(BillingFields.PROMO).isNull(), "no reward");
  }

  private static PromoReward reward(String name) {
    PromoReward reward = REWARDS.get(name);
    if (reward == null) throw new IllegalArgumentException("unknown reward in the specification: " + name);
    return reward;
  }

  private static String couponOf(String reward) {
    if (reward(reward) != PromoReward.LIFETIME_FREE) throw new IllegalArgumentException("a reward with no coupon of its own: " + reward);
    return FREE_FOREVER;
  }

  /** «The owner made the code» is a state: a code of that text still active from an earlier example is that state too. */
  private void make(String code, String coupon, Long uses) throws Exception {
    ownerSwitchedOff(code);
    PromotionCodeCreateParams.Builder params = PromotionCodeCreateParams.builder()
        .setPromotion(PromotionCodeCreateParams.Promotion.builder().setType(PromotionCodeCreateParams.Promotion.Type.COUPON).setCoupon(coupon).build())
        .setCode(code);
    if (uses != null) params.setMaxRedemptions(uses);
    codes.add(stripe().v1().promotionCodes().create(params.build()).getId());
  }

  private JsonNode check(String code) throws Exception {
    return send("GET", PromoRoutes.CHECK + "?" + PromoFields.CODE + "=" + URLEncoder.encode(code, StandardCharsets.UTF_8), null, false);
  }

  private JsonNode send(String method, String path, Object body, boolean asOwner) throws Exception {
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
        .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(Json.write(body)));
    if (body != null) request.header("Content-Type", "application/json");
    if (asOwner) request.header(Headers.ADMIN_KEY, TestEnv.ADMIN_KEY);
    HttpResponse<String> res = HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString());
    return res.body().isEmpty() ? Json.object() : Json.parse(res.body());
  }
}
