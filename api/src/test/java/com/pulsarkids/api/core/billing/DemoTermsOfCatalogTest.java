package com.pulsarkids.api.core.billing;
import static org.junit.jupiter.api.Assertions.assertEquals;
import com.pulsarkids.api.model.plans.PlanTier;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
/** The demo's terms as the free plan's product in Stripe writes them (`demo_days`, `demo_plan`), and what holds when it does not. */
class DemoTermsOfCatalogTest {
  private static Catalog.View withFree(Map<String, String> extra) {
    Map<String, String> meta = new HashMap<>(Map.of("app", "pulsar-kids", "kind", "free", "tier", "free"));
    meta.putAll(extra);
    Catalog.Product free = new Catalog.Product("pulsar_free", "Free", true, meta, List.of());
    return new Catalog.View(List.of(), List.of(), List.of(free), List.of(), Map.of());
  }

  @Test
  void stripeSaysTheDaysAndThePlan() {
    Catalog.View view = withFree(Map.of("demo_days", "10", "demo_plan", "basic"));
    assertEquals(10, CatalogProducts.demoDays(view, 7));
    assertEquals(PlanTier.BASIC, CatalogProducts.demoTier(view, PlanTier.FAMILY));
  }

  @Test
  void noDaysAtAll() {
    assertEquals(0, CatalogProducts.demoDays(withFree(Map.of("demo_days", "0")), 7));
  }

  @Test
  void silentOrWrongMeansTheFallback() {
    Catalog.View silent = withFree(Map.of());
    assertEquals(7, CatalogProducts.demoDays(silent, 7));
    assertEquals(PlanTier.BASIC, CatalogProducts.demoTier(silent, PlanTier.BASIC));
    Catalog.View wrong = withFree(Map.of("demo_days", "a week", "demo_plan", "free"));
    assertEquals(7, CatalogProducts.demoDays(wrong, 7));
    assertEquals(PlanTier.BASIC, CatalogProducts.demoTier(wrong, PlanTier.BASIC));
  }
}
