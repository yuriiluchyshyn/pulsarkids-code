package com.pulsarkids.api.bdd;

import com.pulsarkids.api.model.account.AccountFields;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.http.Routes;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;
import org.springframework.boot.test.web.server.LocalServerPort;

/**
 * The steps of docs/specs/features/first-child-wizard.feature and plan-offer.feature that run against the API (@api): «Більше не показувати»
 * is the account's setting (`wk_parents.child_wizard_off`, `PUT /api/state/prefs`), kept on the server — so it holds on
 * every device — and only a parent's session may change it.
 */
public class WizardSteps {
  private static final HttpClient HTTP = HttpClient.newHttpClient();
  private static final String PREFS = Routes.STATE + Routes.PREFS;

  @LocalServerPort
  int port;

  private String parentToken;
  private String email;

  @When("батьки зберігають «Більше не показувати» для акаунта {string}")
  public void parentsSwitchTheWizardOff(String address) throws Exception {
    email = address;
    parentToken = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, address, AccountFields.CREATE, true), null).body().get("token").asText();
    Answer saved = send("PUT", PREFS, Map.of(AccountFields.CHILD_WIZARD_OFF, true), parentToken);
    assertEquals(200, saved.status(), saved.body().toString());
  }

  @Then("збережений стан акаунта каже, що майстер вимкнено")
  public void theStateSaysTheWizardIsOff() throws Exception {
    theStateSaysItIsOff();
  }

  private void theStateSaysItIsOff() throws Exception {
    assertTrue(send("GET", Routes.STATE, null, parentToken).body().path(Fields.STATE).path(setting).asBoolean(), setting);
  }

  /** The setting this scenario is about. */
  private String setting = AccountFields.CHILD_WIZARD_OFF;

  @When("батьки зберігають «Більше не показувати ці пропозиції» для акаунта {string}")
  public void parentsSwitchTheOfferOff(String address) throws Exception {
    email = address;
    setting = AccountFields.PLAN_OFFER_OFF;
    parentToken = send("POST", Routes.AUTH_LOGIN, Map.of(Fields.EMAIL, address, AccountFields.CREATE, true), null).body().get("token").asText();
    Answer saved = send("PUT", PREFS, Map.of(AccountFields.PLAN_OFFER_OFF, true), parentToken);
    assertEquals(200, saved.status(), saved.body().toString());
  }

  @Then("збережений стан акаунта каже, що пропозицію вимкнено")
  public void theStateSaysTheOfferIsOff() throws Exception {
    theStateSaysItIsOff();
  }

  @Then("сесія дитини цього змінити не може")
  public void aChildsSessionCannotChangeIt() throws Exception {
    // A child of the account, with a nickname and a PIN to sign in by.
    String nickname = "wizard_kid_" + Math.abs(email.hashCode() % 100_000);
    Map<String, Object> child = Map.of("id", nickname, "profile", Map.of("name", "Оля", "nickname", nickname, "pin", "2468"));
    Answer added = send("PUT", Routes.STATE, Map.of("state", Map.of("activeChildId", nickname, "children", List.of(child))), parentToken);
    assertEquals(200, added.status(), added.body().toString());
    String childToken = send("POST", Routes.AUTH_CHILD_LOGIN, Map.of("identifier", nickname, "pin", "2468"), null).body().get("token").asText();

    Answer refused = send("PUT", PREFS, Map.of(setting, false), childToken);
    assertEquals(ApiError.PARENT_ONLY.getCode(), refused.body().path(Fields.ERROR).asText(null));
    theStateSaysItIsOff();
  }

  private record Answer(int status, JsonNode body) {}

  private Answer send(String method, String path, Object body, String token) throws Exception {
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
        .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(Json.write(body)));
    if (body != null) request.header("Content-Type", "application/json");
    if (token != null) request.header("Authorization", "Bearer " + token);
    HttpResponse<String> res = HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString());
    return new Answer(res.statusCode(), res.body().isEmpty() ? Json.object() : Json.parse(res.body()));
  }
}
