package com.pulsarkids.api.mail;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import com.pulsarkids.api.mail.core.Programmes;
import com.pulsarkids.api.mail.core.Rhythm;
import com.pulsarkids.api.mail.model.programmes.RhythmStage;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.random.RandomGenerator;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;

/** The rules of PLAN_RHYTHM (plan-rhythm-programme.feature) one by one, at their edges. */
class RhythmRulesTest {
  private static final ZoneId KYIV = ZoneId.of("Europe/Kyiv");
  /** Wednesday, 18:00 in Kyiv. */
  private static final Instant NOW = Instant.parse("2026-12-09T16:00:00Z");
  private static final LocalDate TODAY = LocalDate.of(2026, 12, 9);
  private static final RandomGenerator RANDOM = RandomGenerator.of("L64X128MixRandom");
  private static final List<String> POOL = List.of("art-mixer");

  private record Make(boolean wanted, Instant since, Instant lastPlay, Set<LocalDate> playDays, Instant renewal, Map<RhythmStage, Instant> stages,
      Map<String, LocalDate> sent, Map<String, LocalDate> played, Set<String> open, List<Instant> others, List<Instant> tips) {
    static Make lastPlay(Instant at) {
      return new Make(true, null, at, Set.of(), null, Map.of(), Map.of(), Map.of(), null, List.of(), List.of());
    }

    Rhythm.Family family() {
      return new Rhythm.Family(wanted, KYIV, since, lastPlay, playDays, renewal, stages, sent, played, open, others, tips);
    }

    Make days(int... ago) {
      Set<LocalDate> out = Arrays.stream(ago).mapToObj(TODAY::minusDays).collect(Collectors.toSet());
      return new Make(wanted, since, lastPlay, out, renewal, stages, sent, played, open, others, tips);
    }

    Make renewal(Instant at) {
      return new Make(wanted, since, lastPlay, playDays, at, stages, sent, played, open, others, tips);
    }

    Make stage(RhythmStage stage, Instant at) {
      return new Make(wanted, since, lastPlay, playDays, renewal, Map.of(stage, at), sent, played, open, others, tips);
    }

    Make since(Instant at) {
      return new Make(wanted, at, lastPlay, playDays, renewal, stages, sent, played, open, others, tips);
    }

    Make wanted(boolean on) {
      return new Make(on, since, lastPlay, playDays, renewal, stages, sent, played, open, others, tips);
    }

    Make games(Map<String, LocalDate> told, Map<String, LocalDate> last, Set<String> ofPlan) {
      return new Make(wanted, since, lastPlay, playDays, renewal, stages, told, last, ofPlan, others, tips);
    }

    Make others(Instant... at) {
      return new Make(wanted, since, lastPlay, playDays, renewal, stages, sent, played, open, List.of(at), tips);
    }

    Make tips(Instant... at) {
      return new Make(wanted, since, lastPlay, playDays, renewal, stages, sent, played, open, others, List.of(at));
    }
  }

  private static RhythmStage stage(Make make) {
    return Rhythm.stageOf(make.family(), NOW);
  }

  private static RhythmStage due(Make make) {
    return Rhythm.dueStage(make.family(), NOW);
  }

  private static Instant daysAgo(long days) {
    return NOW.minus(Duration.ofDays(days));
  }

  @Test
  void aGameAndItsTemplateNameEachOther() {
    assertEquals("math:star_path", Rhythm.gameOf("math-star-path"));
    assertEquals("math", Rhythm.gameOf("math"));
    assertEquals("-x", Rhythm.gameOf("-x"));
    assertEquals("math-star-path", Rhythm.slugOf("math:star_path"));
    assertEquals("PLAN_RHYTHM-art-mixer", new Rhythm.Letter(RhythmStage.RARE, "art-mixer").template());
    assertEquals(Set.of("art-mixer"), Rhythm.pool(List.of(new Programmes.Template("PLAN_RHYTHM-art-mixer", true), new Programmes.Template("PLAN_RHYTHM-off", false),
        new Programmes.Template("PLAN_RHYTHM-", true), new Programmes.Template(null, true), new Programmes.Template("DISCOVER-x", true))));
  }

  @Test
  void theQuietStagesComeByTheDaysWithoutPlay() {
    assertEquals(RhythmStage.QUIET_1, stage(Make.lastPlay(daysAgo(5))));
    assertNull(stage(Make.lastPlay(daysAgo(5).plusMillis(1))));
    assertEquals(RhythmStage.QUIET_1, stage(Make.lastPlay(daysAgo(11))));
    assertEquals(RhythmStage.QUIET_2, stage(Make.lastPlay(daysAgo(12))));
    assertEquals(RhythmStage.QUIET_3, stage(Make.lastPlay(daysAgo(26))));
    assertEquals(RhythmStage.QUIET_3, stage(Make.lastPlay(null).since(daysAgo(26))), "never played: from the account's start");
    assertNull(stage(Make.lastPlay(null)));
  }

  @Test
  void theRenewalWeekWithFewDaysOfPlay() {
    Make playing = Make.lastPlay(NOW.minus(Duration.ofHours(1))).days(30, 28, 27, 26);
    assertEquals(RhythmStage.RENEWAL, stage(playing.renewal(NOW.plus(Duration.ofDays(7)))));
    assertNull(stage(playing.renewal(NOW.plus(Duration.ofDays(7)).plusMillis(1))));
    assertNull(stage(playing.renewal(NOW)));
    assertNull(stage(playing.renewal(null)));
    assertEquals(RhythmStage.RENEWAL, stage(playing.renewal(NOW.plusMillis(1))));
    assertNull(stage(playing.days(29, 28, 27, 26).renewal(NOW.plus(Duration.ofDays(1)))), "four days in the month are enough");
  }

  @Test
  void rarelyAndJustNow() {
    Make fresh = Make.lastPlay(NOW.minus(Duration.ofHours(1)));
    assertEquals(RhythmStage.RARE, stage(fresh.days(0, 13)));
    assertEquals(RhythmStage.RARE, stage(fresh.days(0, 14)));
    assertNull(stage(fresh.days(0, 5, 6)), "three days are not rarely");
    assertNull(stage(fresh), "no day with play known");
    assertNull(stage(Make.lastPlay(daysAgo(3)).days(3)), "the play is not fresh");
  }

  @Test
  void regularlyTwoWeeksInARow() {
    Make fresh = Make.lastPlay(NOW.minus(Duration.ofHours(1)));
    assertEquals(RhythmStage.REGULAR, stage(fresh.days(0, 1, 2, 7, 8, 9)));
    assertEquals(RhythmStage.REGULAR, stage(fresh.days(0, 1, 6, 7, 8, 13)));
    assertNull(stage(fresh.days(0, 1, 2, 7, 8, 14)));
    assertNull(stage(fresh.days(0, 1, 7, 8, 9, 10)));
  }

  @Test
  void aStageSendsItsLetterOncePerQuietPauseOrPeriod() {
    Make quiet = Make.lastPlay(daysAgo(5));
    assertEquals(RhythmStage.QUIET_1, due(quiet));
    assertEquals(RhythmStage.QUIET_1, due(quiet.stage(RhythmStage.QUIET_1, daysAgo(5).minusSeconds(1))), "that letter was for an earlier quiet");
    assertNull(due(quiet.stage(RhythmStage.QUIET_1, daysAgo(1))));
    assertNull(due(quiet.stage(RhythmStage.QUIET_1, daysAgo(5))));
    Make rare = Make.lastPlay(NOW.minus(Duration.ofHours(1))).days(0);
    assertEquals(RhythmStage.RARE, due(rare.stage(RhythmStage.RARE, daysAgo(14))));
    assertNull(due(rare.stage(RhythmStage.RARE, daysAgo(14).plusMillis(1))));
    Make regular = Make.lastPlay(NOW.minus(Duration.ofHours(1))).days(0, 1, 2, 7, 8, 9);
    assertEquals(RhythmStage.REGULAR, due(regular.stage(RhythmStage.REGULAR, daysAgo(30))));
    assertNull(due(regular.stage(RhythmStage.REGULAR, daysAgo(30).plusMillis(1))));
    Instant renewal = NOW.plus(Duration.ofDays(7));
    Make renewing = Make.lastPlay(NOW.minus(Duration.ofHours(1))).renewal(renewal);
    assertEquals(RhythmStage.RENEWAL, due(renewing.stage(RhythmStage.RENEWAL, renewal.minus(Duration.ofDays(8)))), "a letter of the period before");
    assertNull(due(renewing.stage(RhythmStage.RENEWAL, renewal.minus(Duration.ofDays(8)).plusMillis(1))));
    assertNull(due(Make.lastPlay(daysAgo(1))));
  }

  @Test
  void aGameNotPlayedAndNotToldAboutComesFirst() {
    Make quiet = Make.lastPlay(daysAgo(5));
    List<String> pool = List.of("math-star-path", "art-mixer");
    assertEquals("art-mixer", Rhythm.pick(quiet.games(Map.of(), Map.of("math:star_path", TODAY), null).family(), pool, NOW, RANDOM));
    assertEquals("art-mixer", Rhythm.pick(quiet.games(Map.of("math-star-path", TODAY), Map.of(), null).family(), pool, NOW, RANDOM));
    assertEquals("art-mixer", Rhythm.pick(quiet.games(Map.of(), Map.of(), Set.of("art:mixer")).family(), pool, NOW, RANDOM), "only the games of the plan");
    assertNull(Rhythm.pick(quiet.games(Map.of(), Map.of(), Set.of("logic:clock")).family(), pool, NOW, RANDOM));
  }

  @Test
  void whenNoneIsLeftThePlayedLongestAgoComesAgain() {
    Make quiet = Make.lastPlay(daysAgo(5));
    List<String> pool = List.of("math-star-path", "art-mixer");
    LinkedHashMap<String, LocalDate> played = new LinkedHashMap<>();
    played.put("math:star_path", TODAY.minusDays(30));
    played.put("art:mixer", TODAY.minusDays(40));
    assertEquals("art-mixer", Rhythm.pick(quiet.games(Map.of(), played, null).family(), pool, NOW, RANDOM));
    assertEquals("math-star-path", Rhythm.pick(quiet.games(Map.of(), Map.of("math:star_path", TODAY.minusDays(30), "art:mixer", TODAY.minusDays(29)), null).family(), pool, NOW, RANDOM));
    assertNull(Rhythm.pick(quiet.games(Map.of(), Map.of("math:star_path", TODAY.minusDays(29), "art:mixer", TODAY.minusDays(29)), null).family(), pool, NOW, RANDOM));
    assertEquals("art-mixer", Rhythm.pick(quiet.games(Map.of("art-mixer", TODAY.minusDays(90)), Map.of(), null).family(), POOL, NOW, RANDOM));
    assertNull(Rhythm.pick(quiet.games(Map.of("art-mixer", TODAY.minusDays(89)), Map.of(), null).family(), POOL, NOW, RANDOM));
    assertEquals("art-mixer", Rhythm.pick(quiet.games(Map.of("art-mixer", TODAY.minusDays(100)), Map.of("math:star_path", TODAY.minusDays(40)), null).family(), pool, NOW, RANDOM),
        "never played comes before played long ago");
  }

  @Test
  void aLetterGoesInTheEveningButNotOnFridayApartAndWithinTheWeeklyCap() {
    Make quiet = Make.lastPlay(daysAgo(5));
    assertEquals(new Rhythm.Letter(RhythmStage.QUIET_1, "art-mixer"), Rhythm.decide(quiet.family(), POOL, NOW, RANDOM));
    assertNull(Rhythm.decide(quiet.wanted(false).family(), POOL, NOW, RANDOM));
    assertNull(Rhythm.decide(quiet.family(), POOL, NOW.plus(Duration.ofHours(4)), RANDOM), "night");
    Instant friday = Instant.parse("2026-12-11T16:00:00Z");
    assertNull(Rhythm.decide(Make.lastPlay(friday.minus(Duration.ofDays(5))).family(), POOL, friday, RANDOM));
    assertNull(Rhythm.decide(quiet.others(daysAgo(1)).family(), POOL, NOW, RANDOM));
    assertEquals(new Rhythm.Letter(RhythmStage.QUIET_1, "art-mixer"), Rhythm.decide(quiet.others(daysAgo(2)).family(), POOL, NOW, RANDOM));
    assertEquals(new Rhythm.Letter(RhythmStage.QUIET_1, "art-mixer"), Rhythm.decide(quiet.others(NOW.plusSeconds(1)).family(), POOL, NOW, RANDOM));
    assertEquals(new Rhythm.Letter(RhythmStage.QUIET_1, "art-mixer"), Rhythm.decide(quiet.tips(daysAgo(3)).family(), POOL, NOW, RANDOM));
    assertNull(Rhythm.decide(quiet.tips(daysAgo(3), daysAgo(4)).family(), POOL, NOW, RANDOM));
    assertEquals(new Rhythm.Letter(RhythmStage.QUIET_1, "art-mixer"), Rhythm.decide(quiet.tips(daysAgo(3), daysAgo(7)).family(), POOL, NOW, RANDOM));
    assertEquals(new Rhythm.Letter(RhythmStage.QUIET_1, "art-mixer"), Rhythm.decide(quiet.tips(daysAgo(3), NOW.plusSeconds(1)).family(), POOL, NOW, RANDOM));
    assertNull(Rhythm.decide(Make.lastPlay(daysAgo(1)).family(), POOL, NOW, RANDOM), "no stage");
    assertNull(Rhythm.decide(quiet.family(), List.of(), NOW, RANDOM), "no game");
  }

  @Test
  void theNextLetterIsTheFirstPassAtWhichOneIsDue() {
    Instant until = NOW.plus(Duration.ofDays(30));
    assertEquals(new Rhythm.Planned(RhythmStage.QUIET_1, Instant.parse("2026-12-10T16:00:00Z")), Rhythm.next(Make.lastPlay(daysAgo(4)).family(), POOL, NOW, until));
    assertEquals(new Rhythm.Planned(RhythmStage.QUIET_1, Instant.parse("2026-12-10T16:10:00Z")),
        Rhythm.next(Make.lastPlay(daysAgo(4).plusSeconds(1)).family(), POOL, NOW.plusSeconds(1), until));
    assertEquals(new Rhythm.Planned(RhythmStage.QUIET_1, Instant.parse("2026-12-12T15:00:00Z")),
        Rhythm.next(Make.lastPlay(Instant.parse("2026-12-06T16:00:00Z")).family(), POOL, NOW, until), "Friday is passed over");
    assertNull(Rhythm.next(Make.lastPlay(daysAgo(4)).family(), POOL, NOW, Instant.parse("2026-12-10T16:00:00Z")));
    assertNull(Rhythm.next(Make.lastPlay(daysAgo(4)).wanted(false).family(), POOL, NOW, until));
    assertNull(Rhythm.next(Make.lastPlay(daysAgo(4)).family(), List.of(), NOW, until));
  }

  @Test
  void theDaysWithPlayAreKeptForFiveWeeks() {
    assertEquals(Set.of(TODAY.minusDays(34), TODAY),
        Rhythm.keepDays(Set.of(TODAY.minusDays(34), TODAY.minusDays(35), TODAY.plusDays(1)), List.of(TODAY), TODAY));
    Set<LocalDate> days = Rhythm.days("2026-12-02,bad,2026-12-01");
    assertEquals(List.of(LocalDate.of(2026, 12, 1), LocalDate.of(2026, 12, 2)), List.copyOf(days));
    assertEquals("2026-12-01,2026-12-02", Rhythm.keepDaysText(days));
    assertEquals(Set.of(), Rhythm.days(null));
  }

  @Test
  void theStagesAndGamesAreKeptAsPairs() {
    Map<String, String> pairs = Rhythm.pairs("a=1,b=2,=3,c");
    assertEquals(Map.of("a", "1", "b", "2"), pairs);
    assertEquals("a=1,b=2", Rhythm.keepPairs(pairs));
  }
}
