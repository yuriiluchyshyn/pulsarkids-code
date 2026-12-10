package com.pulsarkids.api.mail;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.pulsarkids.api.mail.core.Engagement;
import java.time.Instant;
import java.time.ZoneId;
import org.junit.jupiter.api.Test;

/** The engagement programme's rules that no scenario of engagement-letters.feature spells out. */
class EngagementRulesTest {
  private static final ZoneId KYIV = ZoneId.of("Europe/Kyiv");

  @Test
  void theProgrammeBeginsAtTheConsentWhereOneIsNeeded() {
    Instant made = Instant.parse("2026-12-07T07:00:00Z");
    Instant consent = Instant.parse("2026-12-08T09:00:00Z");
    assertEquals(consent, Engagement.began(new Engagement.Account(made, "pl", ZoneId.of("Europe/Warsaw"), true, false, consent)));
    assertEquals(made, Engagement.began(new Engagement.Account(made, "ua", KYIV, true, false, consent)));
  }

  @Test
  void theZoneIsTheBrowsersElseTheCountrys() {
    assertEquals(ZoneId.of("America/New_York"), Engagement.zoneOf(null, "US"));
    assertEquals(KYIV, Engagement.zoneOf("Europe/Kyiv", "us"));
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
