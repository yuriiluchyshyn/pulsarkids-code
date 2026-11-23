package com.pulsarkids.api.bdd;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.promo.PromoFields;
import com.pulsarkids.api.promo.PromoRoutes;
import com.pulsarkids.api.promo.model.PromoAudience;
import com.pulsarkids.api.promo.model.PromoReward;
import com.pulsarkids.api.support.TestEnv;
import com.pulsarkids.api.web.Headers;
import com.pulsarkids.api.web.Routes;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import org.springframework.boot.test.web.server.LocalServerPort;

/**
 * The steps of docs/specs/features/promo-codes.feature (@api): the owner's promo codes, said in the words of the
 * business and done through the service's own addresses — never its insides.
 */
public class PromoSteps {
  private static final HttpClient HTTP = HttpClient.newHttpClient();
  /** The rewards as the specification names them. */
  private static final Map<String, PromoReward> REWARDS = Map.of("довічний VIP", PromoReward.LIFETIME_VIP, "знижка", PromoReward.PERCENT_DISCOUNT);

  @LocalServerPort
  int port;

  /** What the last step was answered: a check of a code, or a family's sign-up. */
  private JsonNode answer;

  @Given("власник створив промокод {string} з нагородою {string}")
  public void ownerMadeReward(String code, String reward) throws Exception {
    save(Map.of(PromoFields.CODE, code, PromoFields.AUDIENCE, PromoAudience.BLOGGER.wire(), PromoFields.REWARD, reward(reward).wire()));
  }

  @Given("власник створив промокод {string} з нагородою {string} на {int} використання")
  public void ownerMadeLimited(String code, String reward, int uses) throws Exception {
    save(Map.of(PromoFields.CODE, code, PromoFields.AUDIENCE, PromoAudience.BLOGGER.wire(), PromoFields.REWARD, reward(reward).wire(), PromoFields.MAX_USES, uses));
  }

  @Given("власник створив промокод {string} зі знижкою {int}%")
  public void ownerMadeDiscount(String code, int percent) throws Exception {
    save(Map.of(PromoFields.CODE, code, PromoFields.AUDIENCE, PromoAudience.SUBSCRIBER_PROMO.wire(), PromoFields.REWARD, PromoReward.PERCENT_DISCOUNT.wire(), PromoFields.DISCOUNT_PERCENT, percent));
  }

  @Given("власник вимкнув промокод {string}")
  public void ownerSwitchedOff(String code) throws Exception {
    JsonNode codes = send("GET", PromoRoutes.ADMIN, null, true).get(PromoFields.CODES);
    for (JsonNode one : codes) {
      if (one.get(PromoFields.CODE).asText().equalsIgnoreCase(code)) {
        send("PATCH", PromoRoutes.ADMIN, Map.of(PromoFields.ID, one.get(PromoFields.ID).asInt(), PromoFields.ACTIVE, false), true);
        return;
      }
    }
    throw new AssertionError("no promo code " + code);
  }

  @When("власник створює промокод {string} зі знижкою без відсотка")
  public void ownerMakesDiscountWithoutPercent(String code) throws Exception {
    answer = send("PUT", PromoRoutes.ADMIN, Map.of(PromoFields.CODE, code, PromoFields.AUDIENCE, PromoAudience.BLOGGER.wire(), PromoFields.REWARD, PromoReward.PERCENT_DISCOUNT.wire()), true);
  }

  @Then("власник бачить відмову {string}")
  public void ownerIsRefused(String error) {
    assertEquals(error, answer.path(Fields.ERROR).asText(null));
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
    answer = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email, Fields.CREATE, true, Fields.PROMO, code), false);
    assertNotNull(answer.get(Fields.PROMO), "the sign-in answers what the code gave");
  }

  @Then("родина отримує нагороду {string}")
  public void familyGets(String reward) {
    assertEquals(reward(reward).wire(), answer.path(Fields.PROMO).asText(null));
  }

  @Then("родина не отримує нагороди")
  public void familyGetsNothing() {
    assertTrue(answer.path(Fields.PROMO).isNull(), "no reward");
  }

  private static PromoReward reward(String name) {
    PromoReward reward = REWARDS.get(name);
    if (reward == null) throw new IllegalArgumentException("unknown reward in the specification: " + name);
    return reward;
  }

  private void save(Map<String, ?> code) throws Exception {
    JsonNode saved = send("PUT", PromoRoutes.ADMIN, new HashMap<String, Object>(code), true);
    // «The owner made the code» is a state, not an act: a code an earlier example already made is that state too.
    boolean there = saved.has(PromoFields.CODES) || ApiError.PROMO_TAKEN.getCode().equals(saved.path(Fields.ERROR).asText(null));
    assertTrue(there, () -> "the owner's code was refused: " + saved);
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
