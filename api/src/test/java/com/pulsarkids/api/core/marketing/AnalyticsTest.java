package com.pulsarkids.api.core.marketing;

import com.pulsarkids.api.common.json.Json;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.pulsarkids.api.model.marketing.AnalyticsEvent;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** The game's events on their way to Google Analytics: only what is on the lists, and nobody's own id. */
class AnalyticsTest {
  private static final long NOW = 1_800_000_000_000L;
  private static final String DEVICE = "3f2b6c1e-8a4d-4f7b-9c2e-1a2b3c4d5e6f";

  private static Analytics.Batch read(String json) {
    return Analytics.read(Json.parse(json.replace('\'', '"')), NOW);
  }

  @Test
  void onlyTheListedEventsAndDetailsPass() {
    Analytics.Batch batch = read("{'client':'" + DEVICE + "','session':'1800000000','events':["
        + "{'name':'game_select','params':{'game':'math:add','galaxy':'math','name':'Olia','email':'a@b.c'},'at':" + (NOW - 1000) + "},"
        + "{'name':'drop_tables','params':{}},"
        + "{'name':'world_open','params':{'trial':1,'lang':''}}]}");
    assertEquals(DEVICE, batch.device());
    assertEquals(List.of(AnalyticsEvent.GAME_SELECT, AnalyticsEvent.WORLD_OPEN), batch.events().stream().map(Analytics.Event::name).toList());
    assertEquals(Map.of("game", "math:add", "galaxy", "math"), batch.events().get(0).params());
    assertEquals(Map.of("trial", 1L), batch.events().get(1).params());
    assertEquals(NOW, batch.events().get(1).at());
  }

  @Test
  void aBatchWithoutADeviceIsNotSentAndIsCappedInLength() {
    assertTrue(read("{'client':'<script>','events':[{'name':'world_open'}]}").empty());
    StringBuilder many = new StringBuilder("{'client':'" + DEVICE + "','events':[");
    for (int i = 0; i < 50; i++) many.append(i == 0 ? "" : ",").append("{'name':'page_view'}");
    assertEquals(Analytics.MAX_EVENTS, read(many + "]}").events().size());
  }

  @Test
  @SuppressWarnings("unchecked")
  void googleGetsAHashOfTheDeviceTheCountryAndTheSession() {
    Analytics.Batch batch = read("{'client':'" + DEVICE + "','session':'1800000000','events':[{'name':'child_open','at':" + NOW + "}]}");
    Map<String, Object> body = Analytics.payload(batch, "PL");
    String client = (String) body.get("client_id");
    assertEquals(32, client.length());
    assertFalse(client.contains(DEVICE));
    assertEquals(Analytics.clientId(DEVICE), client);
    assertEquals(Map.of("country_id", "PL"), body.get("user_location"));
    Map<String, Object> event = ((List<Map<String, Object>>) body.get("events")).get(0);
    assertEquals("child_open", event.get("name"));
    assertEquals(NOW * 1000, event.get("timestamp_micros"));
    Map<String, Object> params = (Map<String, Object>) event.get("params");
    assertEquals("1800000000", params.get("session_id"));
    assertEquals(1, params.get("engagement_time_msec"));
    assertNull(Analytics.payload(batch, null).get("user_location"));
  }

  @org.junit.jupiter.api.Test
  void aPaidInvoiceIsAPurchaseWithNoOnesAddress() {
    java.util.Map<String, Object> body = Analytics.purchase("in_9", "mum@example.com", 4500, "pln");
    String json = Json.write(body);
    assertTrue(json.contains("\"transaction_id\":\"in_9\""));
    assertTrue(json.contains("\"value\":45.0") && json.contains("\"currency\":\"PLN\"") && json.contains("\"name\":\"purchase\""));
    assertFalse(json.contains("mum@example.com"));
    assertEquals(body.get("client_id"), Analytics.purchase("in_10", "MUM@example.com", 100, "pln").get("client_id"));
  }

  @org.junit.jupiter.api.Test
  void aTrialAndItsPurchaseAreTheSamePayerWithNoAddress() {
    java.util.Map<String, Object> trial = Analytics.trialStarted("Mum@example.com ", "year");
    String json = Json.write(trial);
    assertTrue(json.contains("\"name\":\"trial_started\"") && json.contains("\"plan\":\"family\"") && json.contains("\"period\":\"year\""));
    assertFalse(json.toLowerCase().contains("mum@example.com"));
    assertEquals(trial.get("client_id"), Analytics.purchase("in_1", "mum@example.com", 100, "eur").get("client_id"));
  }

  @org.junit.jupiter.api.Test
  void anEndedFamilySaysWhyOnlyWhenTold() {
    String told = Json.write(Analytics.subscriptionCancelled("mum@example.com", "month", "too_expensive"));
    assertTrue(told.contains("\"name\":\"subscription_cancelled\"") && told.contains("\"reason\":\"too_expensive\""));
    assertFalse(Json.write(Analytics.subscriptionCancelled("mum@example.com", "month", null)).contains("reason"));
  }

  @org.junit.jupiter.api.Test
  void theFunnelsEventsAndDetailsPassTheLists() {
    var body = Json.parse("{\"client\":\"device-0001\",\"events\":[{\"name\":\"begin_checkout\",\"params\":{\"plan\":\"family\",\"period\":\"year\",\"currency\":\"EUR\",\"value\":49.99,\"email\":\"x@y.z\"}},"
        + "{\"name\":\"campaign_details\",\"params\":{\"source\":\"fb\",\"medium\":\"paid\",\"campaign\":\"xmas\"}},{\"name\":\"sign_up\",\"params\":{\"method\":\"auth0\"}}]}");
    Analytics.Batch batch = Analytics.read(body, NOW);
    assertEquals(3, batch.events().size());
    assertEquals(java.util.Map.of("plan", "family", "period", "year", "currency", "EUR", "value", 49.99), batch.events().get(0).params());
    assertEquals("fb", batch.events().get(1).params().get("source"));
  }
}
