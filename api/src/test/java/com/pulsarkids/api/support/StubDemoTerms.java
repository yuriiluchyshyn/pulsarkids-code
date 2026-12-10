package com.pulsarkids.api.support;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.billing.subscription.allowance.DemoTerms;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
/** The demo's days as a scenario sets them in Stripe (the free plan's `demo_days`); null — the real terms. */
@TestConfiguration
public class StubDemoTerms {
  public static Integer days;
  @Bean
  @Primary
  DemoTerms stubDemoTerms(CatalogService catalogs, BillingService billing) {
    return new DemoTerms(catalogs, billing) {
      @Override
      public int days() {
        return StubDemoTerms.days != null ? StubDemoTerms.days : super.days();
      }
    };
  }
}
