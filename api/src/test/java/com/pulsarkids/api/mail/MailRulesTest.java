package com.pulsarkids.api.mail;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.model.DigestSubject;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.promo.core.PromoRules;
import com.pulsarkids.api.promo.model.PromoReward;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** The mail module's and the promo module's rules, with no Spring in them. */
class MailRulesTest {
  private static final ZoneId KYIV = ZoneId.of("Europe/Kyiv");

  @Test
  void theDigestIsDueOnFridayFromHalfPastSixWhereTheParentIs() {
    assertFalse(Digest.due(Instant.parse("2026-11-20T16:29:00Z"), KYIV), "18:29 in Kyiv");
    assertTrue(Digest.due(Instant.parse("2026-11-20T16:30:00Z"), KYIV), "18:30 in Kyiv");
    assertTrue(Digest.due(Instant.parse("2026-11-20T21:59:00Z"), KYIV), "23:59 in Kyiv");
    assertFalse(Digest.due(Instant.parse("2026-11-20T22:00:00Z"), KYIV), "already Saturday in Kyiv");
    assertFalse(Digest.due(Instant.parse("2026-11-20T17:00:00Z"), ZoneId.of("America/New_York")), "noon on Friday in New York");
    assertEquals("2026-W47", Digest.weekKey(Instant.parse("2026-11-20T17:00:00Z"), KYIV));
    assertEquals("2026-W53", Digest.weekKey(Instant.parse("2027-01-01T17:00:00Z"), KYIV), "1 January 2027 still belongs to the last week of 2026");
    assertEquals(Digest.DEFAULT_ZONE, Digest.zoneOf("Nowhere/Land"));
    assertFalse(Digest.knownZone("Mars/Olympus"));
  }

  @Test
  void theLetterSpeaksTheCabinetsLanguageElseTheCountrysElseEnglish() {
    assertEquals(Lang.PL, Digest.langOf("pl", "ua"));
    assertEquals(Lang.UK, Digest.langOf(null, "UA"));
    assertEquals(Lang.EN, Digest.langOf("xx", "de"));
  }

  @Test
  void aWeekIsWhatCameAfterTheBaseAndAPathMovedBackIsNoLoss() {
    Digest.Snapshot base = new Digest.Snapshot(10, 40, Map.of("math:add", 3, "logic:mirror", 5));
    Digest.Snapshot now = new Digest.Snapshot(30, 90, Map.of("math:add", 6, "math:sub", 2, "logic:mirror", 2));
    Digest.Week week = Digest.between(base, now);
    assertEquals(20, week.tasks());
    assertEquals(50, week.artifacts());
    assertEquals(Map.of(DigestSubject.MATH, 4), week.steps());
    assertEquals(1, week.newGames());
    assertFalse(week.quiet());
    assertTrue(Digest.between(now, now).quiet());
    assertFalse(Digest.between(new Digest.Snapshot(0, 0, Map.of()), new Digest.Snapshot(0, 0, Map.of())).everPlayed());
    assertFalse(Digest.isPathStep("math", "add#plays"));
    assertFalse(Digest.isPathStep("res", "p1:kind"));
  }

  @Test
  void aLettersHtmlIsEscapedAndItsTextTwinSaysTheSame() {
    List<MailHtml.Block> blocks = List.of(new MailHtml.Heading("<Марко & Оля>"), new MailHtml.Button("Open", "https://x/?a=1&b=2"));
    String html = MailHtml.page("uk", "t", blocks);
    assertTrue(html.contains("&lt;Марко &amp; Оля&gt;") && html.contains("a=1&amp;b=2"));
    assertTrue(MailHtml.text(blocks).contains("<Марко & Оля>"));
  }

  @Test
  void aPromoCodeIsShortPlainAndTakenWhileItMayBe() {
    assertEquals("OLENA_VIP", PromoRules.normalise(" olena_vip "));
    assertNull(PromoRules.normalise("no spaces"));
    assertNull(PromoRules.normalise("ab"));
    Instant now = Instant.parse("2026-11-20T12:00:00Z");
    assertTrue(PromoRules.takeable(true, null, null, 500, now));
    assertFalse(PromoRules.takeable(true, now, null, 0, now), "past its date");
    assertFalse(PromoRules.takeable(true, null, 1, 1, now), "used up");
    assertFalse(PromoRules.takeable(false, null, null, 0, now), "switched off");
    assertTrue(PromoRules.fits(PromoReward.LIFETIME_VIP, null, null, null));
    assertFalse(PromoRules.fits(PromoReward.PERCENT_DISCOUNT, 0, null, null));
    assertFalse(PromoRules.fits(PromoReward.EXTENDED_TRIAL, null, 400, null));
    assertFalse(PromoRules.fits(PromoReward.LIFETIME_VIP, null, null, 0), "a limit of none is no code");
  }

  @Test
  void thePortalsArePathsOfTheSitesDomainAndTheApiItsSubdomain() {
    assertEquals("https://pulsarkids.com/parents", com.pulsarkids.api.core.Portals.parentsOf("https://pulsarkids.com"));
    assertEquals("https://pulsarkids.com/parents", com.pulsarkids.api.core.Portals.parentsOf("https://parents.pulsarkids.com"), "an old subdomain");
    assertEquals("https://dev.pulsarkids.com/parents", com.pulsarkids.api.core.Portals.parentsOf("https://dev.pulsarkids.com/"));
    assertEquals("http://localhost:4321", com.pulsarkids.api.core.Portals.parentsOf("http://localhost:4321"), "a developer's machine has no portals");
  }
}
