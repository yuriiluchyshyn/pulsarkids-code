package com.pulsarkids.api.core.marketing;

import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Secrets;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** A new parent account told to Meta: only with the pixel's own cookies, and the address never in the clear. */
class MetaConversionsTest {
  private static final String FBP = "fb.1.1763450000000.1234567890";
  private static final String FBC = "fb.1.1763450000000.IwAR0abc_DEF-123";

  @Test
  void withoutThePixelsCookiesNothingIsSent() {
    assertNull(MetaConversions.clean(null));
    assertNull(MetaConversions.clean(Json.parse("{}")));
    assertNull(MetaConversions.clean(Json.parse("{\"fbp\":\"hello\",\"fbc\":\"<script>\"}")));
  }

  @Test
  void onlyCookiesShapedLikeThePixelsPass() {
    MetaConversions.Ids ids = MetaConversions.clean(Json.parse("{\"fbp\":\"" + FBP + "\",\"fbc\":\"x\"}"));
    assertTrue(ids.present());
    assertEquals(FBP, ids.fbp());
    assertNull(ids.fbc());
  }

  @Test
  @SuppressWarnings("unchecked")
  void theEventCarriesHashesNotTheAddress() {
    MetaConversions.Ids ids = new MetaConversions.Ids(FBP, FBC);
    Map<String, Object> body = MetaConversions.registration(42, " Mom@Example.com ", ids, "203.0.113.7", "Mozilla/5.0", "US",
        "https://parents.pulsarkids.com/parent-login", 1_763_450_000L);
    Map<String, Object> event = ((List<Map<String, Object>>) body.get("data")).get(0);
    assertEquals("CompleteRegistration", event.get("event_name"));
    assertEquals("reg-42", event.get("event_id"));
    assertEquals("website", event.get("action_source"));
    Map<String, Object> user = (Map<String, Object>) event.get("user_data");
    assertEquals(List.of(Secrets.sha256Hex("mom@example.com")), user.get("em"));
    assertEquals(FBP, user.get("fbp"));
    assertEquals(FBC, user.get("fbc"));
    assertEquals("203.0.113.7", user.get("client_ip_address"));
    assertFalse(Json.write(body).toLowerCase().contains("mom@example.com"));
  }

  @Test
  @SuppressWarnings("unchecked")
  void aLocalAddressIsLeftOut() {
    Map<String, Object> body = MetaConversions.registration(1, "a@b.co", new MetaConversions.Ids(FBP, null), "local", "", null, null, 1L);
    Map<String, Object> user = (Map<String, Object>) ((List<Map<String, Object>>) body.get("data")).get(0).get("user_data");
    assertFalse(user.containsKey("client_ip_address"));
    assertFalse(user.containsKey("client_user_agent"));
  }

  @org.junit.jupiter.api.Test
  void aPaidInvoiceIsAPurchaseCountedOnce() {
    java.util.Map<String, Object> body = MetaConversions.purchase("in_123", "Mum@Example.com ", 9900, "uah", 1_800_000_000L);
    @SuppressWarnings("unchecked")
    java.util.Map<String, Object> event = ((java.util.List<java.util.Map<String, Object>>) body.get("data")).get(0);
    org.junit.jupiter.api.Assertions.assertEquals("Purchase", event.get("event_name"));
    org.junit.jupiter.api.Assertions.assertEquals("pay-in_123", event.get("event_id"));
    org.junit.jupiter.api.Assertions.assertEquals(java.util.Map.of("value", 99.0, "currency", "UAH"), event.get("custom_data"));
    org.junit.jupiter.api.Assertions.assertEquals(java.util.Map.of("em", java.util.List.of(MetaConversions.hashedEmail("mum@example.com"))), event.get("user_data"));
  }

  @org.junit.jupiter.api.Test
  void aTrialIsStartTrialOncePerSubscription() {
    String json = Json.write(MetaConversions.startTrial("sub_42", "Mum@Example.com ", 1_800_000_000L));
    assertTrue(json.contains("\"event_name\":\"StartTrial\"") && json.contains("\"event_id\":\"trial-sub_42\""));
    assertFalse(json.toLowerCase().contains("mum@example.com"));
  }
}
