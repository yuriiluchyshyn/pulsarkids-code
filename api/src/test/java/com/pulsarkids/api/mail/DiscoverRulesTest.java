package com.pulsarkids.api.mail;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.pulsarkids.api.core.plans.PlanRights;
import com.pulsarkids.api.mail.core.Discover;
import com.pulsarkids.api.mail.core.Programmes;
import com.pulsarkids.api.mail.model.programmes.DiscoverTopic;
import com.pulsarkids.api.model.plans.PlanTier;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.random.RandomGenerator;
import org.junit.jupiter.api.Test;

/** The rules of DISCOVER (discover-programme.feature) one by one, at their edges. */
class DiscoverRulesTest {
  private static final ZoneId KYIV = ZoneId.of("Europe/Kyiv");
  /** Wednesday, 18:00 in Kyiv. */
  private static final Instant NOW = Instant.parse("2026-12-09T16:00:00Z");
  private static final RandomGenerator RANDOM = RandomGenerator.of("L64X128MixRandom");
  private static final List<String> GENERAL = List.of("values");

  private record Make(boolean wanted, boolean paid, Instant lastPlay, Instant discoverAt, Set<String> discoverSent, Set<String> returnSent,
      boolean inEngagement, Instant engagementBegan, List<Instant> others, List<Instant> tips, Set<DiscoverTopic> untried) {
    static Make base() {
      return new Make(true, false, NOW.minus(Duration.ofDays(1)), null, Set.of(), Set.of(), false, null, List.of(), List.of(), Set.of());
    }

    Discover.Family family() {
      return new Discover.Family(wanted, paid, KYIV, lastPlay, discoverAt, discoverSent, returnSent, inEngagement, engagementBegan, others, tips, untried);
    }

    Make discoverAt(Instant at) {
      return new Make(wanted, paid, lastPlay, at, discoverSent, returnSent, inEngagement, engagementBegan, others, tips, untried);
    }

    Make began(Instant at) {
      return new Make(wanted, paid, lastPlay, discoverAt, discoverSent, returnSent, inEngagement, at, others, tips, untried);
    }

    Make others(Instant... at) {
      return new Make(wanted, paid, lastPlay, discoverAt, discoverSent, returnSent, inEngagement, engagementBegan, List.of(at), tips, untried);
    }

    Make tips(Instant... at) {
      return new Make(wanted, paid, lastPlay, discoverAt, discoverSent, returnSent, inEngagement, engagementBegan, others, List.of(at), untried);
    }

    Make sent(Set<String> discover, Set<String> back) {
      return new Make(wanted, paid, lastPlay, discoverAt, discover, back, inEngagement, engagementBegan, others, tips, untried);
    }

    Make untried(Set<DiscoverTopic> topics, boolean onPaid) {
      return new Make(wanted, onPaid, lastPlay, discoverAt, discoverSent, returnSent, inEngagement, engagementBegan, others, tips, topics);
    }
  }

  private static Discover.Letter decide(Make make, Instant now) {
    return Discover.decide(make.family(), GENERAL, now, RANDOM);
  }

  private static Discover.Usage usage(boolean all, int children, Set<String> galaxies) {
    return new Discover.Usage(all, children, all, all, all, all, all, all, all, galaxies);
  }

  @Test
  void theUntriedTopicsAreWhatTheFamilyHasNotUsed() {
    assertEquals(EnumSet.allOf(DiscoverTopic.class), Discover.untried(usage(false, 1, Set.of())));
    Set<String> galaxies = Set.of("math", "geography", "language", "logic", "astronomy", "history", "ecology", "nature", "art");
    assertEquals(Set.of(), Discover.untried(usage(true, 2, galaxies)));
    assertEquals(Set.of(DiscoverTopic.SECOND_CHILD, DiscoverTopic.GALAXY_ART), Discover.untried(usage(true, 1, Set.of("math", "geography", "language", "logic", "astronomy", "history", "ecology", "nature"))));
    for (DiscoverTopic one : List.of(DiscoverTopic.FAMILY_GOALS, DiscoverTopic.SCREEN_LIMITS, DiscoverTopic.WEATHER_DIARY, DiscoverTopic.QUICK_ACCESS,
        DiscoverTopic.CHILD_THEME, DiscoverTopic.WEEKLY_REPORT, DiscoverTopic.COMPANION_SPEED, DiscoverTopic.VOICE_CHOICE)) {
      boolean[] used = new boolean[9];
      java.util.Arrays.fill(used, true);
      used[List.of(DiscoverTopic.FAMILY_GOALS, DiscoverTopic.SCREEN_LIMITS, DiscoverTopic.WEATHER_DIARY, DiscoverTopic.QUICK_ACCESS, DiscoverTopic.CHILD_THEME,
          DiscoverTopic.WEEKLY_REPORT, DiscoverTopic.COMPANION_SPEED, DiscoverTopic.VOICE_CHOICE).indexOf(one)] = false;
      Discover.Usage usage = new Discover.Usage(used[0], 2, used[1], used[2], used[3], used[4], used[5], used[6], used[7], galaxies);
      assertEquals(Set.of(one), Discover.untried(usage), one.name());
    }
  }

  @Test
  void theTopicsAreTheActiveTemplatesWithThePrefix() {
    assertEquals(Set.of("values"), Discover.pool(List.of(new Programmes.Template("DISCOVER-values", true), new Programmes.Template("DISCOVER-off", false),
        new Programmes.Template("DISCOVER-", true), new Programmes.Template(null, true), new Programmes.Template("START_PROGRAM-why", true))));
    assertEquals("DISCOVER-values", new Discover.Letter("values").template());
  }

  @Test
  void theChildrenPlayWhenOnePlayedWithinTwoDays() {
    assertFalse(Discover.playing(null, NOW, KYIV));
    assertTrue(Discover.playing(Instant.parse("2026-12-06T22:00:00Z"), NOW, KYIV), "00:00 on 7 December in Kyiv");
    assertFalse(Discover.playing(Instant.parse("2026-12-06T21:59:00Z"), NOW, KYIV), "23:59 on 6 December in Kyiv");
  }

  @Test
  void aLetterGoesInTheEveningButNotOnFriday() {
    assertEquals(new Discover.Letter("values"), decide(Make.base(), NOW));
    assertNull(decide(Make.base(), NOW.minus(Duration.ofHours(2))), "afternoon");
    Instant friday = Instant.parse("2026-12-11T16:00:00Z");
    assertNull(Discover.decide(new Make(true, false, friday, null, Set.of(), Set.of(), false, null, List.of(), List.of(), Set.of()).family(), GENERAL, friday, RANDOM));
    Make off = new Make(false, false, NOW, null, Set.of(), Set.of(), false, null, List.of(), List.of(), Set.of());
    assertNull(decide(off, NOW));
    Make quiet = new Make(true, false, NOW.minus(Duration.ofDays(4)), null, Set.of(), Set.of(), false, null, List.of(), List.of(), Set.of());
    assertNull(decide(quiet, NOW), "the children do not play");
  }

  @Test
  void oneLetterInTenDays() {
    assertNull(decide(Make.base().discoverAt(NOW.minus(Discover.PAUSE).plusMillis(1)), NOW));
    assertEquals(new Discover.Letter("values"), decide(Make.base().discoverAt(NOW.minus(Discover.PAUSE)), NOW));
  }

  @Test
  void notDuringTheEngagementProgramme() {
    Make in = new Make(true, false, NOW.minus(Duration.ofDays(1)), null, Set.of(), Set.of(), true, null, List.of(), List.of(), Set.of());
    assertNull(decide(in, NOW));
    assertNull(Discover.next(in.family(), GENERAL, NOW, NOW.plus(Duration.ofDays(30))));
    assertNull(decide(Make.base().began(NOW.minus(Duration.ofDays(13))), NOW), "its last letter is still ahead");
    assertNull(decide(Make.base().began(NOW.minus(Duration.ofDays(15))), NOW), "its last letter a day ago");
    assertEquals(new Discover.Letter("values"), decide(Make.base().began(NOW.minus(Duration.ofDays(16))), NOW), "two days after its last letter, one tip this week");
    assertNull(decide(Make.base().began(NOW.minus(Duration.ofDays(16))).tips(NOW.minus(Duration.ofDays(3))), NOW), "with one more tip the week is full");
    assertEquals(new Discover.Letter("values"), decide(Make.base().began(NOW.minus(Duration.ofDays(30))), NOW));
  }

  @Test
  void twoDaysApartFromTheOtherLettersAndTwoAWeek() {
    assertNull(decide(Make.base().others(NOW.minus(Duration.ofDays(1))), NOW));
    assertEquals(new Discover.Letter("values"), decide(Make.base().others(NOW.minus(Duration.ofDays(2))), NOW));
    assertEquals(new Discover.Letter("values"), decide(Make.base().others(NOW.plusSeconds(1)), NOW), "a letter not gone yet");
    assertEquals(new Discover.Letter("values"), decide(Make.base().tips(NOW.minus(Duration.ofDays(3))), NOW));
    assertNull(decide(Make.base().tips(NOW.minus(Duration.ofDays(3)), NOW.minus(Duration.ofDays(4))), NOW));
    assertEquals(new Discover.Letter("values"), decide(Make.base().tips(NOW.minus(Duration.ofDays(3)), NOW.minus(Duration.ofDays(7))), NOW), "a week ago is out");
    assertEquals(new Discover.Letter("values"), decide(Make.base().tips(NOW.minus(Duration.ofDays(3)), NOW.plusSeconds(1)), NOW));
  }

  @Test
  void thePersonalTopicsGoFirstAndNoneTwice() {
    List<String> pool = List.of("values", "family-goals", "galaxy-math");
    Make base = Make.base();
    assertEquals(new Discover.Letter("family-goals"), Discover.decide(base.untried(Set.of(DiscoverTopic.FAMILY_GOALS), false).family(), pool, NOW, RANDOM));
    assertEquals(new Discover.Letter("values"), Discover.decide(base.family(), pool, NOW, RANDOM), "tried: only the general one");
    assertEquals(new Discover.Letter("values"), Discover.decide(base.untried(Set.of(DiscoverTopic.FAMILY_GOALS), false).sent(Set.of(), Set.of("first-family-goal")).family(), pool, NOW, RANDOM), "its twin went");
    assertEquals(new Discover.Letter("values"), Discover.decide(base.untried(Set.of(DiscoverTopic.FAMILY_GOALS), false).sent(Set.of("family-goals"), Set.of()).family(), pool, NOW, RANDOM));
    assertEquals(new Discover.Letter("galaxy-math"), Discover.decide(base.untried(Set.of(DiscoverTopic.GALAXY_MATH), false).family(), pool, NOW, RANDOM));
    assertEquals(new Discover.Letter("values"), Discover.decide(base.untried(Set.of(DiscoverTopic.GALAXY_MATH), true).family(), pool, NOW, RANDOM), "a paid family hears of games from PLAN_RHYTHM");
    assertNull(Discover.decide(base.sent(Set.of("values"), Set.of()).family(), GENERAL, NOW, RANDOM));
    assertNull(Discover.decide(base.sent(Set.of(), Set.of("values")).family(), GENERAL, NOW, RANDOM));
  }

  @Test
  void theNextLetterIsTheFirstPassThatEveryRuleLets() {
    Instant monday = Instant.parse("2026-12-07T10:00:00Z");
    Make playing = new Make(true, false, monday, null, Set.of(), Set.of(), false, null, List.of(), List.of(), Set.of());
    Instant until = monday.plus(Duration.ofDays(30));
    assertEquals(Instant.parse("2026-12-07T15:00:00Z"), Discover.next(playing.family(), GENERAL, monday, until));
    assertEquals(Instant.parse("2026-12-07T15:10:00Z"), Discover.next(playing.family(), GENERAL, Instant.parse("2026-12-07T15:00:01Z"), until));
    Instant friday = Instant.parse("2026-12-11T10:00:00Z");
    assertEquals(Instant.parse("2026-12-12T15:00:00Z"), Discover.next(playing.family(), GENERAL, friday, until));
    assertNull(Discover.next(playing.family(), GENERAL, monday, Instant.parse("2026-12-07T15:00:00Z")));
    assertNull(Discover.next(playing.family(), List.of(), monday, until));
    assertNull(Discover.next(new Make(false, false, monday, null, Set.of(), Set.of(), false, null, List.of(), List.of(), Set.of()).family(), GENERAL, monday, until));
  }

  private static PlanRights rights(PlanTier tier, boolean goals) {
    return new PlanRights(tier, 1, null, true, true, false, goals, false, false, false, Map.of());
  }

  @Test
  void theNoteNamesTheCheapestPlanThatHasIt() {
    Map<PlanTier, PlanRights> plans = new EnumMap<>(PlanTier.class);
    plans.put(PlanTier.FREE, rights(PlanTier.FREE, false));
    plans.put(PlanTier.BASIC, rights(PlanTier.BASIC, false));
    plans.put(PlanTier.FAMILY, rights(PlanTier.FAMILY, true));
    plans.put(PlanTier.MAX, rights(PlanTier.MAX, true));
    assertEquals(PlanTier.FAMILY, Discover.planFor("family-goals", PlanTier.FREE, plans));
    assertNull(Discover.planFor("family-goals", PlanTier.FAMILY, plans));
    assertNull(Discover.planFor("weather-diary", PlanTier.FREE, plans), "needs nothing");
    assertNull(Discover.planFor("values", PlanTier.FREE, plans), "a general topic");
    Map<PlanTier, PlanRights> none = Map.of(PlanTier.FREE, rights(PlanTier.FREE, false), PlanTier.BASIC, rights(PlanTier.BASIC, false),
        PlanTier.FAMILY, rights(PlanTier.FAMILY, false), PlanTier.MAX, rights(PlanTier.MAX, false));
    assertNull(Discover.planFor("family-goals", PlanTier.FREE, none));
  }

  @Test
  void theReturnTopicsHadAreTheSameSlugsAndTheirTwins() {
    assertEquals(Set.of("family-goals", "first-family-goal", "weather-diary", "values"), Discover.returnHad(Set.of("family-goals", "weather-diary", "values")));
  }
}
