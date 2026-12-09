package com.pulsarkids.api.mail;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.pulsarkids.api.common.time.Weeks;
import com.pulsarkids.api.mail.core.Programmes;
import com.pulsarkids.api.mail.model.programmes.InfoProgramme;
import com.pulsarkids.api.model.plans.PlanTier;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.random.RandomGenerator;
import org.junit.jupiter.api.Test;

/** The rules of START_PROGRAM and RETURN_PROGRAM (info-programmes.feature) one by one, at their edges. */
class ProgrammesRulesTest {
  private static final ZoneId KYIV = ZoneId.of("Europe/Kyiv");
  /** Wednesday, 18:00 in Kyiv. */
  private static final Instant SIGNED_UP = Instant.parse("2026-12-02T16:00:00Z");
  private static final RandomGenerator RANDOM = RandomGenerator.of("L64X128MixRandom");

  private static Programmes.Family family(Instant lastPlay, int playDays, Instant startAt, Set<String> startSent, Instant engagement) {
    return new Programmes.Family(true, SIGNED_UP, lastPlay, playDays, KYIV, startAt, startSent, null, Set.of(), engagement);
  }

  private static Programmes.Family fresh() {
    return family(null, 0, null, Set.of(), null);
  }

  @Test
  void theTopicsAreTheActiveTemplatesOfEachProgramme() {
    Map<InfoProgramme, Set<String>> pools = Programmes.pools(List.of(
        new Programmes.Template("START_PROGRAM-why", true), new Programmes.Template("START_PROGRAM-off", false),
        new Programmes.Template("RETURN_PROGRAM-games", true), new Programmes.Template("DISCOVER-x", true),
        new Programmes.Template("START_PROGRAM-", true)));
    assertEquals(Set.of("why"), pools.get(InfoProgramme.START));
    assertEquals(Set.of("games"), pools.get(InfoProgramme.RETURN));
  }

  @Test
  void aFamilyGetsThemOnlyWhenEveryConditionHolds() {
    assertTrue(Programmes.wanted(true, true, true, false, true));
    assertFalse(Programmes.wanted(false, true, true, false, true));
    assertFalse(Programmes.wanted(true, false, true, false, true));
    assertFalse(Programmes.wanted(true, true, false, false, true));
    assertFalse(Programmes.wanted(true, true, true, true, true));
    assertFalse(Programmes.wanted(true, true, true, false, false));
  }

  @Test
  void onlyTheFreePlanGetsThem() {
    assertTrue(Programmes.free(null));
    assertTrue(Programmes.free(PlanTier.FREE));
    assertFalse(Programmes.free(PlanTier.BASIC));
  }

  @Test
  void theDaysWithPlayAreTheToldDaysAndOneForEachWeekWithoutThem() {
    LocalDate told = LocalDate.of(2026, 12, 2);
    String itsWeek = Weeks.key(told.atStartOfDay(KYIV).toInstant(), KYIV);
    assertEquals(3, Programmes.seenPlayDays(Set.of(itsWeek, "2026-W40", "2026-W41"), Set.of(told), KYIV));
    assertEquals(1, Programmes.seenPlayDays(Set.of(itsWeek), Set.of(told), KYIV));
    assertEquals(0, Programmes.seenPlayDays(Set.of(), Set.of(), KYIV));
  }

  @Test
  void fromThreeDaysWithPlayTheFamilyIsPastTheStart() {
    assertEquals(InfoProgramme.START, Programmes.programmeOf(Programmes.STARTED_DAYS - 1));
    assertEquals(InfoProgramme.RETURN, Programmes.programmeOf(Programmes.STARTED_DAYS));
  }

  @Test
  void aLetterIsDueWhenNobodyPlayedForThePause() {
    Duration pause = InfoProgramme.START.getPause();
    Instant played = SIGNED_UP.plus(Duration.ofDays(1));
    Programmes.Family family = family(played, 1, null, Set.of(), null);
    assertTrue(Programmes.due(InfoProgramme.START, family, played.plus(pause)));
    assertFalse(Programmes.due(InfoProgramme.START, family, played.plus(pause).minusMillis(1)));
    assertTrue(Programmes.due(InfoProgramme.START, fresh(), SIGNED_UP.plus(pause)), "never played: from the sign-up");
    assertFalse(Programmes.due(InfoProgramme.START, fresh(), SIGNED_UP.plus(pause).minusMillis(1)));
  }

  @Test
  void aLetterAfterThePlayCountsFromTheLetter() {
    Duration pause = InfoProgramme.START.getPause();
    Instant played = SIGNED_UP.plus(Duration.ofDays(1));
    Instant letter = played.plus(Duration.ofDays(4));
    Programmes.Family family = family(played, 1, letter, Set.of("why"), null);
    assertFalse(Programmes.due(InfoProgramme.START, family, letter.plus(pause).minusMillis(1)));
    assertTrue(Programmes.due(InfoProgramme.START, family, letter.plus(pause)));
    Programmes.Family before = family(played, 1, played.minusSeconds(1), Set.of("why"), null);
    assertTrue(Programmes.due(InfoProgramme.START, before, played.plus(pause)), "a letter before the play does not count");
    Programmes.Family nothing = new Programmes.Family(true, null, null, 0, KYIV, letter, Set.of(), null, Set.of(), null);
    assertTrue(Programmes.due(InfoProgramme.START, nothing, letter.plus(pause)));
    assertFalse(Programmes.due(InfoProgramme.START, new Programmes.Family(true, null, null, 0, KYIV, null, Set.of(), null, Set.of(), null), letter));
  }

  @Test
  void theEveningIsFromFiveUntilNine() {
    assertTrue(Programmes.evening(Instant.parse("2026-12-02T15:00:00Z"), KYIV));
    assertFalse(Programmes.evening(Instant.parse("2026-12-02T14:59:59Z"), KYIV));
    assertTrue(Programmes.evening(Instant.parse("2026-12-02T18:59:59Z"), KYIV));
    assertFalse(Programmes.evening(Instant.parse("2026-12-02T19:00:00Z"), KYIV));
  }

  @Test
  void theLettersKeepAnHourFromTheEngagementOnes() {
    Instant engagement = Instant.parse("2026-12-01T08:00:00Z"); // 10:00 in Kyiv
    assertTrue(Programmes.apartFromEngagement(engagement, KYIV, null));
    assertFalse(Programmes.apartFromEngagement(Instant.parse("2026-12-02T08:00:00Z"), KYIV, engagement));
    assertFalse(Programmes.apartFromEngagement(Instant.parse("2026-12-02T09:15:00Z"), KYIV, engagement), "within the spread");
    assertFalse(Programmes.apartFromEngagement(Instant.parse("2026-12-02T10:14:00Z"), KYIV, engagement));
    assertTrue(Programmes.apartFromEngagement(Instant.parse("2026-12-02T10:15:00Z"), KYIV, engagement));
    assertTrue(Programmes.apartFromEngagement(Instant.parse("2026-12-02T07:00:00Z"), KYIV, engagement));
    assertFalse(Programmes.apartFromEngagement(Instant.parse("2026-12-02T07:01:00Z"), KYIV, engagement));
  }

  @Test
  void aTopicIsPickedFromThoseNotYetSent() {
    assertEquals("b", Programmes.pick(List.of("a", "b", "a"), Set.of("a"), RANDOM));
    assertNull(Programmes.pick(List.of("a", "b"), Set.of("a", "b"), RANDOM));
  }

  @Test
  void aLetterIsDecidedOnlyInTheEveningApartAndDue() {
    Instant due = SIGNED_UP.plus(InfoProgramme.START.getPause());
    Programmes.Letter letter = Programmes.decide(fresh(), List.of("why"), List.of("games"), due, RANDOM);
    assertEquals(new Programmes.Letter(InfoProgramme.START, "why"), letter);
    assertEquals("START_PROGRAM-why", letter.template());
    assertNull(Programmes.decide(new Programmes.Family(false, SIGNED_UP, null, 0, KYIV, null, Set.of(), null, Set.of(), null), List.of("why"), List.of(), due, RANDOM));
    assertNull(Programmes.decide(fresh(), List.of("why"), List.of(), due.plus(Duration.ofHours(4)), RANDOM), "night");
    assertNull(Programmes.decide(family(null, 0, null, Set.of(), Instant.parse("2026-12-01T16:00:00Z")), List.of("why"), List.of(), due, RANDOM), "with engagement");
    assertNull(Programmes.decide(fresh(), List.of("why"), List.of(), due.minus(Duration.ofDays(1)), RANDOM), "not due");
    assertNull(Programmes.decide(family(null, 0, null, Set.of("why"), null), List.of("why"), List.of(), due, RANDOM), "all sent");
    Instant played = SIGNED_UP;
    Programmes.Letter back = Programmes.decide(family(played, 3, null, Set.of(), null), List.of("why"), List.of("games"), played.plus(InfoProgramme.RETURN.getPause()), RANDOM);
    assertEquals(new Programmes.Letter(InfoProgramme.RETURN, "games"), back);
  }

  @Test
  void theForecastRunsTheRulesForwardLetterByLetter() {
    Instant first = SIGNED_UP.plus(InfoProgramme.START.getPause());
    Instant second = first.plus(InfoProgramme.START.getPause());
    Instant until = SIGNED_UP.plus(Duration.ofDays(30));
    assertEquals(List.of(new Programmes.Planned(InfoProgramme.START, first), new Programmes.Planned(InfoProgramme.START, second)),
        Programmes.forecast(fresh(), List.of("a", "b"), List.of(), SIGNED_UP, until));
    assertEquals(List.of(new Programmes.Planned(InfoProgramme.START, first)), Programmes.forecast(family(null, 0, null, Set.of("a"), null), List.of("a", "b"), List.of(), SIGNED_UP, until));
    assertEquals(List.of(), Programmes.forecast(fresh(), List.of("a"), List.of(), SIGNED_UP, first));
    assertEquals(List.of(), Programmes.forecast(new Programmes.Family(false, SIGNED_UP, null, 0, KYIV, null, Set.of(), null, Set.of(), null), List.of("a"), List.of(), SIGNED_UP, until));
    assertEquals(List.of(), Programmes.forecast(new Programmes.Family(true, null, null, 0, KYIV, null, Set.of(), null, Set.of(), null), List.of("a"), List.of(), SIGNED_UP, until));
    Instant late = Instant.parse("2026-12-05T17:05:00Z"); // 19:05: the next pass on the grid
    assertEquals(List.of(new Programmes.Planned(InfoProgramme.START, Instant.parse("2026-12-05T17:10:00Z"))),
        Programmes.forecast(fresh(), List.of("a"), List.of(), late.plusSeconds(1), until));
    Instant night = Instant.parse("2026-12-05T19:30:00Z");
    assertEquals(List.of(new Programmes.Planned(InfoProgramme.START, Instant.parse("2026-12-06T15:00:00Z"))),
        Programmes.forecast(fresh(), List.of("a"), List.of(), night, until), "the next evening");
    Programmes.Family returning = new Programmes.Family(true, SIGNED_UP, SIGNED_UP, 3, KYIV, null, Set.of(), null, Set.of(), null);
    assertEquals(List.of(new Programmes.Planned(InfoProgramme.RETURN, SIGNED_UP.plus(InfoProgramme.RETURN.getPause()))),
        Programmes.forecast(returning, List.of("a"), List.of("g"), SIGNED_UP, until));
  }

  @Test
  void aPlayOnANewDayAddsADay() {
    Instant play = Instant.parse("2026-12-02T21:30:00Z"); // 23:30 in Kyiv, 2 December
    assertEquals(2, Programmes.playDaysAfter(2, LocalDate.of(2026, 12, 1), null, KYIV));
    assertEquals(3, Programmes.playDaysAfter(2, null, play, KYIV));
    assertEquals(3, Programmes.playDaysAfter(2, LocalDate.of(2026, 12, 1), play, KYIV));
    assertEquals(2, Programmes.playDaysAfter(2, LocalDate.of(2026, 12, 2), play, KYIV));
    assertEquals(2, Programmes.playDaysAfter(2, LocalDate.of(2026, 12, 3), play, KYIV));
  }

  @Test
  void theTopicsAreKeptAsAList() {
    assertEquals(Set.of(), Programmes.topics(null));
    assertEquals(List.of("a", "b"), List.copyOf(Programmes.topics(" a, ,b,a")));
    assertEquals("a,b", Programmes.keep(Programmes.topics("a,b")));
  }
}
