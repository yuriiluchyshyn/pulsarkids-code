package com.pulsarkids.api.service.demo;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.service.billing.subscription.allowance.DemoTerms;
import java.time.Instant;
import org.junit.jupiter.api.Test;

/** A demo's two ends: its every-game week (`DemoTerms.weekEnd`) and its deletion if nobody comes back (`DemoService.endsAt`). */
class DemoEndsAtTest {
  private static final Instant CREATED = Instant.parse("2026-12-01T10:00:00Z");
  /** Seven days, as the free plan's `demo_days` in Stripe says by default. */
  private static final DemoTerms WEEK = new DemoTerms(null, null) {
    @Override
    public int days() {
      return 7;
    }
  };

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
    assertNull(WEEK.weekEnd(confirmed));
  }

  @Test
  void theEveryGameWeekEndsSevenDaysAfterTheStartWhateverTheVisits() {
    assertEquals(Instant.parse("2026-12-08T10:00:00Z"), WEEK.weekEnd(parent(Instant.parse("2026-12-05T08:00:00Z"), null)));
  }
}
