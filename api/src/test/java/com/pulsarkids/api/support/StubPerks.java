package com.pulsarkids.api.support;

import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.perks.EngagementPerksService;
import java.time.Instant;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.Map;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

/** Plans and codes of the engagement letters without Stripe: while `on`, what the scenario set; else the real ones. */
@TestConfiguration
public class StubPerks {
  public static boolean on;
  public static boolean campaign;
  /** Stripe gives no personal codes (it is out of reach). */
  public static boolean noCodes;
  /** Family's free days the stand-in's plans have. */
  public static int trialDays = 7;
  public static final Map<BillingPeriod, EngagementPerks.Code> CODES = new EnumMap<>(BillingPeriod.class);
  public static final Map<Integer, PlanTier> TIERS = new HashMap<>();

  @Bean
  @Primary
  EngagementPerks stub(EngagementPerksService real) {
    return new EngagementPerks() {
      @Override
      public boolean free(int parentId) {
        return on ? TIERS.getOrDefault(parentId, PlanTier.FREE) == PlanTier.FREE : real.free(parentId);
      }

      @Override
      public Map<Integer, PlanTier> tiers() {
        return on ? TIERS : real.tiers();
      }

      @Override
      public Map<Integer, java.time.Instant> renewals() {
        return on ? Map.of() : real.renewals();
      }

      @Override
      public boolean report(PlanTier tier) {
        return real.report(tier);
      }

      @Override
      public boolean campaign() {
        return on ? campaign : real.campaign();
      }

      @Override
      public EngagementPerks.Code code(int parentId, Lang lang, BillingPeriod period, Instant until) {
        if (!on) return real.code(parentId, lang, period, until);
        if (noCodes) return null;
        return CODES.computeIfAbsent(period, (p) -> new EngagementPerks.Code(p == BillingPeriod.YEAR ? "PK-YEAR22" : "PK-MONTH2", until, true));
      }

      @Override
      public Map<BillingPeriod, EngagementPerks.Code> lastCodes(int parentId) {
        return on ? CODES : real.lastCodes(parentId);
      }

      @Override
      public Map<BillingPeriod, Price> prices(String country) {
        if (!on) return real.prices(country);
        return "pl".equals(country)
            ? Map.of(BillingPeriod.MONTH, new Price(1999, 1199, 1399, 40, "pln", true), BillingPeriod.YEAR, new Price(19999, 13999, 19999, 30, "pln", true))
            : Map.of(BillingPeriod.MONTH, new Price(7900, 4740, 5530, 40, "uah", true), BillingPeriod.YEAR, new Price(79900, 55930, 79900, 30, "uah", true));
      }

      @Override
      public Facts facts(Lang lang, String country) {
        return on ? new Facts(15, 28, 42, 3, trialDays) : real.facts(lang, country);
      }
    };
  }
}
