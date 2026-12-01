package com.pulsarkids.api.mail;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.model.EngagementStep;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import org.junit.jupiter.api.Test;

/** The engagement programme's rules that no scenario of engagement-letters.feature spells out. */
class EngagementRulesTest {
  private static final ZoneId KYIV = ZoneId.of("Europe/Kyiv");
  private static final Engagement.Programme ON = new Engagement.Programme(true, Instant.parse("2026-12-01T10:00:00Z"));

  private static Engagement.Account account() {
    return new Engagement.Account(Instant.parse("2026-12-07T07:00:00Z"), "ua", KYIV, true, false, null, null, null);
  }

  @Test
  void aLetterPlannedForTheLastMinuteGoesWithThePassAfterItAndNoLater() {
    Engagement.Account late = new Engagement.Account(Instant.parse("2026-12-07T07:00:00Z"), "ua", KYIV, true, false, null, null, null);
    List<Engagement.Sent> sent = List.of(new Engagement.Sent(EngagementStep.DAY_0, Instant.parse("2026-12-06T18:30:00Z"), true));
    Instant after = Instant.parse("2026-12-07T18:34:00Z");
    Engagement.Planned planned = Engagement.plan(ON, late, sent, after).get(0);
    assertTrue(Engagement.due(planned, after, KYIV), "20:34 in Kyiv");
    Instant tooLate = Instant.parse("2026-12-07T18:50:00Z");
    assertFalse(Engagement.due(Engagement.plan(ON, late, sent, tooLate).get(0), tooLate, KYIV), "20:50 in Kyiv");
  }

  @Test
  void theZoneIsTheBrowsersElseTheCountrys() {
    assertEquals(ZoneId.of("America/New_York"), Engagement.zoneOf(null, "US"));
    assertEquals(KYIV, Engagement.zoneOf("Europe/Kyiv", "us"));
  }

  @Test
  void aRefusedLetterIsTriedOnThreeEveningsAndThenGivenUp() {
    List<Engagement.Sent> refused = List.of(
        new Engagement.Sent(EngagementStep.DAY_0, Instant.parse("2026-12-07T16:05:00Z"), false),
        new Engagement.Sent(EngagementStep.DAY_0, Instant.parse("2026-12-08T16:05:00Z"), false));
    assertFalse(Engagement.givenUp(account(), refused, EngagementStep.DAY_0));
    List<Engagement.Sent> thrice = new java.util.ArrayList<>(refused);
    thrice.add(new Engagement.Sent(EngagementStep.DAY_0, Instant.parse("2026-12-09T16:05:00Z"), false));
    assertTrue(Engagement.givenUp(account(), thrice, EngagementStep.DAY_0));
  }

  @Test
  void aCodeWorksTenDaysTheDayOfItsLetterIncluded() {
    assertEquals(Instant.parse("2026-12-23T22:00:00Z"), Engagement.codeUntil(Instant.parse("2026-12-14T16:05:00Z"), KYIV), "midnight after 23 December in Kyiv");
  }

  @Test
  void theLowestPriceIsSaidInTheEuOnly() {
    assertTrue(Engagement.lowestPriceShown("PL"));
    assertTrue(Engagement.lowestPriceShown("de"));
    assertFalse(Engagement.lowestPriceShown("ua"));
    assertFalse(Engagement.lowestPriceShown("us"));
    assertFalse(Engagement.lowestPriceShown(null));
  }
}
