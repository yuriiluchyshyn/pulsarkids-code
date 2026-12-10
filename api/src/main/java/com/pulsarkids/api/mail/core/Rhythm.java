package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.mail.model.programmes.RhythmStage;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.random.RandomGenerator;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The rules of PLAN_RHYTHM with no Spring, no database and no Brevo in them
 * (docs/specs/features/plan-rhythm-programme.feature): for a family on a paid plan, by the days any of its children
 * played, one stage (`RhythmStage`) at a time; each letter tells about one game the children have not played yet.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Rhythm {
  public static final String PREFIX = "PLAN_RHYTHM-";
  /** How far back the days with play are kept on the contact. */
  public static final int KEPT_DAYS = 35;
  static final int RARE_WINDOW = 14;
  static final int RARE_MAX = 2;
  static final Duration RARE_PAUSE = Duration.ofDays(14);
  static final int REGULAR_PER_WEEK = 3;
  static final Duration REGULAR_PAUSE = Duration.ofDays(30);
  static final Duration RENEWAL_BEFORE = Duration.ofDays(7);
  static final int RENEWAL_WINDOW = 30;
  static final int RENEWAL_FEW = 4;
  /** A game already told about may come again after this long… */
  static final Duration AGAIN_AFTER = Duration.ofDays(90);
  /** …and only when the children last played it this many days ago or earlier. */
  static final int PLAYED_LONG_AGO = 30;
  private static final char GAME_MARK = ':';
  private static final char DASH = '-';
  private static final char UNDERSCORE = '_';
  private static final String SEPARATOR = ",";
  private static final String EQUALS = "=";

  /**
   * What the rules know of a family. `since` — when its quiet began if the children never played (the account's start);
   * `playDays` — the days any child played, by the family's calendar; `renewal` — when the plan charges next (null —
   * a gift, set to end, or not known); `stages` — when the last letter of each stage went; `sent` — the games told
   * about and when; `played` — the last day each game was played (`<galaxy>:<game>`); `open` — the games of its plan;
   * `others` / `tips` — as `Discover.Family` has them.
   */
  public record Family(boolean wanted, ZoneId zone, Instant since, Instant lastPlay, Set<LocalDate> playDays, Instant renewal,
      Map<RhythmStage, Instant> stages, Map<String, LocalDate> sent, Map<String, LocalDate> played, Set<String> open,
      List<Instant> others, List<Instant> tips) {}

  public record Letter(RhythmStage stage, String slug) {
    public String template() {
      return PREFIX + slug;
    }
  }

  /** A letter the programme will send if nobody plays meanwhile: its stage and about when. */
  public record Planned(RhythmStage stage, Instant at) {}

  /** The game of a template's slug: `math-star-path` → `math:star_path`. */
  public static String gameOf(String slug) {
    int dash = slug.indexOf(DASH);
    return dash <= 0 ? slug : slug.substring(0, dash) + GAME_MARK + slug.substring(dash + 1).replace(DASH, UNDERSCORE);
  }

  /** The slug of a game's template: `math:star_path` → `math-star-path`. */
  public static String slugOf(String gameId) {
    return gameId.replace(GAME_MARK, DASH).replace(UNDERSCORE, DASH);
  }

  /** The games of PLAN_RHYTHM: every active template named with its prefix. */
  public static Set<String> pool(Collection<Programmes.Template> templates) {
    Set<String> out = new LinkedHashSet<>();
    for (Programmes.Template one : templates) {
      if (one.active() && one.name() != null && one.name().startsWith(PREFIX) && one.name().length() > PREFIX.length()) out.add(one.name().substring(PREFIX.length()));
    }
    return out;
  }

  /** How many of `days` fall `from`…`to` days before `today` (0 — today). */
  static long count(Set<LocalDate> days, LocalDate today, int from, int to) {
    return days.stream().filter((day) -> {
      long ago = ChronoUnit.DAYS.between(day, today);
      return ago >= from && ago <= to;
    }).count();
  }

  /** When the quiet began: the last play, else the account's start. */
  static Instant quietSince(Family family) {
    return family.lastPlay() != null ? family.lastPlay() : family.since();
  }

  /** The family's stage now, whatever went before; null — none (they play, but not two weeks in a row yet). */
  public static RhythmStage stageOf(Family family, Instant now) {
    LocalDate today = now.atZone(family.zone()).toLocalDate();
    if (family.renewal() != null && !now.isBefore(family.renewal().minus(RENEWAL_BEFORE)) && now.isBefore(family.renewal())
        && count(family.playDays(), today, 0, RENEWAL_WINDOW - 1) < RENEWAL_FEW) return RhythmStage.RENEWAL;
    Instant quiet = quietSince(family);
    if (quiet != null) {
      long days = Duration.between(quiet, now).toDays();
      RhythmStage reached = null;
      for (RhythmStage one : RhythmStage.values()) if (one.quiet() && days >= one.getQuietDays()) reached = one;
      if (reached != null) return reached;
    }
    // Rarely, and just now: a letter while the play is fresh, well before the quiet's first one.
    long recent = count(family.playDays(), today, 0, RARE_WINDOW - 1);
    if (recent >= 1 && recent <= RARE_MAX && Discover.playing(family.lastPlay(), now, family.zone())) return RhythmStage.RARE;
    if (count(family.playDays(), today, 0, 6) >= REGULAR_PER_WEEK && count(family.playDays(), today, 7, 13) >= REGULAR_PER_WEEK) return RhythmStage.REGULAR;
    return null;
  }

  /** The stage whose letter is due now, or null: the stage, and no letter of it yet in this quiet, pause or period. */
  public static RhythmStage dueStage(Family family, Instant now) {
    RhythmStage stage = stageOf(family, now);
    if (stage == null) return null;
    Instant last = family.stages().get(stage);
    if (last == null) return stage;
    return switch (stage) {
      case QUIET_1, QUIET_2, QUIET_3 -> {
        Instant quiet = quietSince(family);
        yield quiet != null && last.isBefore(quiet) ? stage : null;
      }
      case RARE -> now.isBefore(last.plus(RARE_PAUSE)) ? null : stage;
      case REGULAR -> now.isBefore(last.plus(REGULAR_PAUSE)) ? null : stage;
      case RENEWAL -> last.isAfter(family.renewal().minus(RENEWAL_BEFORE).minus(Duration.ofDays(1))) ? null : stage;
    };
  }

  /** In the evening, not on Friday (the weekly report), apart from the other letters, within the weekly cap. */
  static boolean timely(Family family, Instant now) {
    ZoneId zone = family.zone();
    if (!Programmes.evening(now, zone) || now.atZone(zone).getDayOfWeek() == DayOfWeek.FRIDAY) return false;
    Instant since = now.minus(Discover.GAP);
    for (Instant at : family.others()) if (at.isAfter(since) && !at.isAfter(now)) return false;
    Instant week = now.minus(Discover.WEEK);
    return family.tips().stream().filter((at) -> at.isAfter(week) && !at.isAfter(now)).count() < Discover.PER_WEEK;
  }

  /**
   * The game to tell about: one no child played and the family was not told about, at random; when none is left, the
   * one played longest ago (at least `PLAYED_LONG_AGO` days), not told about for `AGAIN_AFTER`; null — none. Only
   * games of the family's plan.
   */
  public static String pick(Family family, Collection<String> pool, Instant now, RandomGenerator random) {
    LocalDate today = now.atZone(family.zone()).toLocalDate();
    List<String> fresh = new ArrayList<>();
    List<String> again = new ArrayList<>();
    for (String slug : new LinkedHashSet<>(pool)) {
      String game = gameOf(slug);
      if (family.open() != null && !family.open().contains(game)) continue;
      LocalDate played = family.played().get(game);
      LocalDate told = family.sent().get(slug);
      if (played == null && told == null) fresh.add(slug);
      else if ((told == null || !told.isAfter(today.minus(AGAIN_AFTER.toDays(), ChronoUnit.DAYS)))
          && (played == null || !played.isAfter(today.minusDays(PLAYED_LONG_AGO)))) again.add(slug);
    }
    if (!fresh.isEmpty()) return fresh.get(random.nextInt(fresh.size()));
    return again.stream().min(Comparator.comparing((String slug) -> family.played().getOrDefault(gameOf(slug), LocalDate.MIN))).orElse(null);
  }

  /** The letter due for the family now, or null. `pool` — the games of the templates active in Brevo. */
  public static Letter decide(Family family, Collection<String> pool, Instant now, RandomGenerator random) {
    if (!family.wanted() || !timely(family, now)) return null;
    RhythmStage stage = dueStage(family, now);
    if (stage == null) return null;
    String slug = pick(family, pool, now, random);
    return slug == null ? null : new Letter(stage, slug);
  }

  /** The next letter if nobody plays: the first pass from `now` at which one is due; null — none before `until`. */
  public static Planned next(Family family, Collection<String> pool, Instant now, Instant until) {
    if (!family.wanted() || pick(family, pool, now, RandomGenerator.of("L64X128MixRandom")) == null) return null;
    long step = Programmes.PASS.toMillis();
    for (Instant at = Instant.ofEpochMilli((now.toEpochMilli() + step - 1) / step * step); at.isBefore(until); at = at.plus(Programmes.PASS)) {
      if (!timely(family, at)) continue;
      RhythmStage stage = dueStage(family, at);
      if (stage != null) return new Planned(stage, at);
    }
    return null;
  }

  /** The days with play to keep: those of the last `KEPT_DAYS`, `more` added. */
  public static Set<LocalDate> keepDays(Set<LocalDate> days, Collection<LocalDate> more, LocalDate today) {
    Set<LocalDate> out = new TreeSet<>();
    out.addAll(days);
    out.addAll(more);
    out.removeIf((day) -> day.isBefore(today.minusDays(KEPT_DAYS - 1)) || day.isAfter(today));
    return out;
  }

  public static Set<LocalDate> days(String kept) {
    Set<LocalDate> out = new TreeSet<>();
    for (String one : Programmes.topics(kept)) {
      try {
        out.add(LocalDate.parse(one));
      } catch (java.time.format.DateTimeParseException err) {
        // a day written by hand wrongly is skipped
      }
    }
    return out;
  }

  public static String keepDaysText(Set<LocalDate> days) {
    return String.join(SEPARATOR, days.stream().map(LocalDate::toString).toList());
  }

  /** `key=value,key=value` as Brevo keeps the stages and the games told about. */
  public static Map<String, String> pairs(String kept) {
    Map<String, String> out = new LinkedHashMap<>();
    for (String one : Programmes.topics(kept)) {
      int at = one.indexOf(EQUALS);
      if (at > 0) out.put(one.substring(0, at), one.substring(at + 1));
    }
    return out;
  }

  public static String keepPairs(Map<String, String> pairs) {
    List<String> out = new ArrayList<>();
    pairs.forEach((key, value) -> out.add(key + EQUALS + value));
    return String.join(SEPARATOR, out);
  }
}
