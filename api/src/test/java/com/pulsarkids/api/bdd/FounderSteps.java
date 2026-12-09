package com.pulsarkids.api.bdd;

import com.pulsarkids.api.model.account.AccountFields;
import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.data.marketing.SettingRepository;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.schema.SchemaService;
import com.pulsarkids.api.support.TestEnv;
import com.pulsarkids.api.http.Headers;
import com.pulsarkids.api.http.Routes;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.HashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;

/**
 * The steps of docs/specs/features/founders.feature (@api @stripe): families made before paying was first switched on
 * stay free for ever — a Family subscription of nothing in Stripe's sandbox. Done through the service's own addresses; after each scenario the paid mode and the day it was first
 * switched on are put back (the database is shared with the other tests).
 */
public class FounderSteps {
  private static final HttpClient HTTP = HttpClient.newHttpClient();
  private static final String SETTINGS = Routes.ADMIN_USERS + "?part=settings";

  @LocalServerPort
  int port;

  @Autowired
  SettingRepository settings;

  @Autowired
  SettingsService siteSettings;

  @Autowired
  SchemaService schema;

  /** The session of each family by its address, and the accounts made (deleted after a scenario of paying). */
  private final Map<String, String> tokens = new HashMap<>();
  private final java.util.List<Long> made = new java.util.ArrayList<>();

  /** Runs before `StripeHooks` takes the sandbox's key away: the accounts go, and their Stripe customers with them. */
  @After(value = "@stripe", order = 100)
  public void eraseMade() throws Exception {
    for (long id : made) send("DELETE", Routes.ADMIN_USERS + "?id=" + id, null, null, true);
    made.clear();
  }

  @Before("@api")
  @After("@api")
  public void putPayingBack() {
    schema.ensure();
    settings.deleteById(SettingsService.PAID_SINCE_KEY);
    siteSettings.setPaidMode(false);
  }

  @Given("родина {string} зареєструвалась, коли оплата ще була вимкнена")
  public void signedUpBefore(String email) throws Exception {
    assertFalse(siteSettings.paidModeStored());
    signUp(email);
    // The day of a sign-up is the database's clock: the next instant is after it.
    Thread.sleep(5);
  }

  @When("родина {string} реєструється")
  public void signsUp(String email) throws Exception {
    Thread.sleep(5);
    signUp(email);
  }

  @Given("власник уперше вмикає оплату")
  @When("власник знову вмикає оплату")
  public void ownerSwitchesOn() throws Exception {
    owner(true);
  }

  @Given("власник вимикає оплату")
  public void ownerSwitchesOff() throws Exception {
    owner(false);
  }

  @Then("план родини {string} — «безкоштовно назавжди»")
  public void founder(String email) throws Exception {
    JsonNode me = asFamily(email, Routes.BILLING_ME);
    assertEquals("max", me.get(BillingFields.ACCESS).asText());
  }

  @Then("родина {string} може мати скільки завгодно дітей")
  public void noChildLimit(String email) throws Exception {
    assertTrue(asFamily(email, Routes.STATE).at("/limits/children").isNull());
  }

  @Then("родині {string} не треба вибирати план")
  public void nothingToChoose(String email) throws Exception {
    assertFalse(asFamily(email, Routes.BILLING_ME).get(BillingFields.MUST_CHOOSE).asBoolean());
  }

  @Then("родина {string} живе за правилами плану: {int} дитина")
  public void heldToPlan(String email, int children) throws Exception {
    assertEquals("free", asFamily(email, Routes.BILLING_ME).get(BillingFields.ACCESS).asText());
    assertEquals(children, asFamily(email, Routes.STATE).at("/limits/children").asInt());
  }

  // ---------------------------------------------------------------------------

  private void signUp(String email) throws Exception {
    JsonNode in = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, email, AccountFields.CREATE, true), null, false);
    tokens.put(email, in.get("token").asText());
    made.add(in.at("/user/id").asLong());
  }

  private void owner(boolean on) throws Exception {
    send("PUT", SETTINGS, Map.of("paidMode", on), null, true);
  }

  private JsonNode asFamily(String email, String path) throws Exception {
    return send("GET", path, null, tokens.get(email), false);
  }

  private JsonNode send(String method, String path, Object body, String token, boolean asOwner) throws Exception {
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
        .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(Json.write(body)));
    if (body != null) request.header("Content-Type", "application/json");
    if (token != null) request.header("Authorization", "Bearer " + token);
    if (asOwner) request.header(Headers.ADMIN_KEY, TestEnv.ADMIN_KEY);
    HttpResponse<String> res = HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString());
    return res.body().isEmpty() ? Json.object() : Json.parse(res.body());
  }
}
