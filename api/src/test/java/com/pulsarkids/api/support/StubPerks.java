package com.pulsarkids.api.support;

import com.pulsarkids.api.core.EngagementPerks;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.PlanTier;
import com.pulsarkids.api.service.EngagementPerksService;
import java.time.Instant;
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
  public static EngagementPerks.Code code;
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
      public boolean report(PlanTier tier) {
        return real.report(tier);
      }

      @Override
      public boolean campaign() {
        return on ? campaign : real.campaign();
      }

      @Override
      public EngagementPerks.Code code(int parentId, Lang lang, Instant until) {
        if (!on) return real.code(parentId, lang, until);
        if (code == null) code = new EngagementPerks.Code("PK-TEST22", until, true);
        return code;
      }

      @Override
      public EngagementPerks.Code lastCode(int parentId) {
        return on ? code : real.lastCode(parentId);
      }

      @Override
      public Facts facts(Lang lang, String country) {
        return on ? new Facts(15, 28, 42, 3, 7, 30) : real.facts(lang, country);
      }
    };
  }
}
