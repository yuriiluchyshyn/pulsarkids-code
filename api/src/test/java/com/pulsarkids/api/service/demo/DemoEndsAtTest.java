package com.pulsarkids.api.service.demo;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.service.billing.subscription.allowance.PlanAllowanceService;
import java.time.Instant;
import org.junit.jupiter.api.Test;

/** A demo's two ends: its every-game week (`PlanAllowanceService.demoWeekEnd`) and its deletion if nobody comes back (`DemoService.endsAt`). */
class DemoEndsAtTest {
  private static final Instant CREATED = Instant.parse("2026-12-01T10:00:00Z");

  private static Parent parent(Instant lastSeen, Instant confirmed) {
    Parent p = new Parent();
    p.setCreatedAt(CREATED);
    p.setLastSeenAt(lastSeen);
    p.setConfirmedAt(confirmed);
    return p;
  }

  @Test
  void aDemoNeverVisitedAgainEndsThirtyDaysAfterItBegan() {
    assertEquals(Instant.parse("2026-12-31T10:00:00Z"), DemoService.endsAt(parent(null, null)));
  }

  @Test
  void eachVisitMovesTheEndThirtyDaysOn() {
    assertEquals(Instant.parse("2027-01-04T08:00:00Z"), DemoService.endsAt(parent(Instant.parse("2026-12-05T08:00:00Z"), null)));
  }

  @Test
  void aConfirmedAccountNeverEnds() {
    Parent confirmed = parent(null, Instant.parse("2026-12-02T10:00:00Z"));
    assertNull(DemoService.endsAt(confirmed));
    assertNull(PlanAllowanceService.demoWeekEnd(confirmed));
  }

  @Test
  void theEveryGameWeekEndsSevenDaysAfterTheStartWhateverTheVisits() {
    assertEquals(Instant.parse("2026-12-08T10:00:00Z"), PlanAllowanceService.demoWeekEnd(parent(Instant.parse("2026-12-05T08:00:00Z"), null)));
  }
}
