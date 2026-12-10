package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.common.time.Weeks;
import com.pulsarkids.api.mail.model.programmes.InfoProgramme;
import com.pulsarkids.api.model.plans.PlanTier;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.random.RandomGenerator;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The rules of the information programmes with no Spring, no database and no Brevo in them
 * (docs/specs/features/info-programmes.feature): which programme a family is in, whether a letter is due now, which one.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Programmes {
  /** From this many days with play the family is past the start: its letters are `InfoProgramme.RETURN`'s. */
  public static final int STARTED_DAYS = 3;
  /** The letters go in the family's evening, from `FROM` until `UNTIL`. */
  static final LocalTime FROM = LocalTime.of(17, 0);
  static final LocalTime UNTIL = LocalTime.of(21, 0);
  /** At least this far from a letter of the engagement programme. */
  static final Duration APART = Duration.ofHours(1);
  /**
   * The engagement letters come this long after the time of day their programme began: each automation waits whole days
   * after the one before, plus the first 15 minutes, the server's passes and the day-7 codes (scripts/brevo-workflow.mjs).
   */
  static final Duration ENGAGEMENT_SPREAD = Duration.ofMinutes(75);
  private static final long DAY_MINUTES = Duration.ofDays(1).toMinutes();
  private static final String SEPARATOR = ",";

  /**
   * What the rules know of a family. `since` — when it could begin to play (its sign-up or confirmation); `lastPlay` —
   * when a child last played (null — never); `playDays` — on how many days the children played; `startAt`/`returnAt` —
   * the last letter of each programme (null — none); `engagement` — when its engagement letters come each day (null — it
   * is in none of them now).
   */
  public record Family(boolean wanted, Instant since, Instant lastPlay, int playDays, ZoneId zone,
      Instant startAt, Set<String> startSent, Instant returnAt, Set<String> returnSent, Instant engagement) {
    Instant lastOf(InfoProgramme programme) {
      return programme == InfoProgramme.START ? startAt : returnAt;
    }

    Set<String> sentOf(InfoProgramme programme) {
      return programme == InfoProgramme.START ? startSent : returnSent;
    }

    /** The family as it will be once a letter of `programme` went at `at`. */
    Family after(InfoProgramme programme, Instant at) {
      return programme == InfoProgramme.START
          ? new Family(wanted, since, lastPlay, playDays, zone, at, startSent, returnAt, returnSent, engagement)
          : new Family(wanted, since, lastPlay, playDays, zone, startAt, startSent, at, returnSent, engagement);
    }
  }

  /** A letter the programmes will send if nobody plays meanwhile: its programme and about when (the pass that finds it due). */
  public record Planned(InfoProgramme programme, Instant at) {}

  /** How often the server looks for due letters (`asyncjobs/MailJobs`): a forecast's times are on this grid. */
  static final Duration PASS = Duration.ofMinutes(10);

  /** The letter to send: its programme and topic. */
  public record Letter(InfoProgramme programme, String topic) {
    public String template() {
      return programme.template(topic);
    }
  }

  /** A template of Brevo as the programmes see it. */
  public record Template(String name, boolean active) {}

  /** The topics of each programme: every active template named with its prefix. */
  public static Map<InfoProgramme, Set<String>> pools(Collection<Template> templates) {
    Map<InfoProgramme, Set<String>> out = new EnumMap<>(InfoProgramme.class);
    for (InfoProgramme one : InfoProgramme.values()) out.put(one, new LinkedHashSet<>());
    for (Template template : templates) {
      if (!template.active()) continue;
      for (InfoProgramme one : InfoProgramme.values()) {
        String topic = one.topicOf(template.name());
        if (topic != null) out.get(one).add(topic);
      }
    }
    return out;
  }

  /** Whether the family may get the letters: the owner switched them on, it wants tips and offers, its address is proved, it consented. */
  public static boolean wanted(boolean switchedOn, boolean offers, boolean confirmed, boolean disabled, boolean consented) {
    return switchedOn && offers && confirmed && !disabled && consented;
  }

  /**
   * Whether the family may get START_PROGRAM or RETURN_PROGRAM by its plan: only on the free one (null — paying is
   * off, everyone is). A paid family gets PLAN_RHYTHM instead (`Rhythm`).
   */
  public static boolean free(PlanTier tier) {
    return tier == null || tier == PlanTier.FREE;
  }

  /**
   * The fewest days with play our database proves: each day a fact was told to a child (`told`, by the family's
   * calendar), and one day for each week with tasks (`weeks`, `Weeks.key`) on which no fact was told.
   */
  public static int seenPlayDays(Set<String> weeks, Set<LocalDate> told, ZoneId zone) {
    Set<String> covered = new LinkedHashSet<>();
    for (LocalDate day : told) covered.add(Weeks.key(day.atStartOfDay(zone).toInstant(), zone));
    int out = told.size();
    for (String week : weeks) if (!covered.contains(week)) out++;
    return out;
  }

  public static InfoProgramme programmeOf(int playDays) {
    return playDays < STARTED_DAYS ? InfoProgramme.START : InfoProgramme.RETURN;
  }

  /** Nobody played and no letter of the programme went for its pause. */
  public static boolean due(InfoProgramme programme, Family family, Instant now) {
    Instant quiet = family.lastPlay() != null ? family.lastPlay() : family.since();
    Instant last = family.lastOf(programme);
    if (last != null && (quiet == null || last.isAfter(quiet))) quiet = last;
    return quiet != null && !now.isBefore(quiet.plus(programme.getPause()));
  }

  public static boolean evening(Instant now, ZoneId zone) {
    LocalTime at = now.atZone(zone).toLocalTime();
    return !at.isBefore(FROM) && at.isBefore(UNTIL);
  }

  /** At least `APART` from the time of day the engagement letters come (`engagement` … + `ENGAGEMENT_SPREAD`); null — none come. */
  public static boolean apartFromEngagement(Instant now, ZoneId zone, Instant engagement) {
    if (engagement == null) return true;
    long at = minuteOfDay(now, zone);
    long from = minuteOfDay(engagement, zone);
    long into = Math.floorMod(at - from, DAY_MINUTES);
    long spread = ENGAGEMENT_SPREAD.toMinutes();
    if (into <= spread) return false;
    long after = into - spread;
    long before = DAY_MINUTES - into;
    return Math.min(after, before) >= APART.toMinutes();
  }

  private static long minuteOfDay(Instant at, ZoneId zone) {
    LocalTime time = at.atZone(zone).toLocalTime();
    return time.getHour() * 60L + time.getMinute();
  }

  /** A topic of `pool` the family has not had, picked at random; null — it had them all. */
  public static String pick(Collection<String> pool, Set<String> sent, RandomGenerator random) {
    List<String> left = new ArrayList<>(new LinkedHashSet<>(pool));
    left.removeAll(sent);
    return left.isEmpty() ? null : left.get(random.nextInt(left.size()));
  }

  /** The letter due for the family now, or null. `startPool`, `returnPool` — the topics of the templates active in Brevo. */
  public static Letter decide(Family family, Collection<String> startPool, Collection<String> returnPool, Instant now, RandomGenerator random) {
    if (!family.wanted() || !evening(now, family.zone()) || !apartFromEngagement(now, family.zone(), family.engagement())) return null;
    InfoProgramme programme = programmeOf(family.playDays());
    if (!due(programme, family, now)) return null;
    String topic = pick(programme == InfoProgramme.START ? startPool : returnPool, family.sentOf(programme), random);
    return topic == null ? null : new Letter(programme, topic);
  }

  /**
   * Every letter the programmes will send from `now` until `until` if nobody plays: the same rules as `decide`, run
   * forward pass by pass — each letter after the one before, until the topics not yet sent run out. A play moves them all.
   */
  public static List<Planned> forecast(Family family, Collection<String> startPool, Collection<String> returnPool, Instant now, Instant until) {
    List<Planned> out = new ArrayList<>();
    if (!family.wanted()) return out;
    InfoProgramme programme = programmeOf(family.playDays());
    Set<String> left = new LinkedHashSet<>(programme == InfoProgramme.START ? startPool : returnPool);
    left.removeAll(family.sentOf(programme));
    Family next = family;
    for (int i = 0; i < left.size(); i++) {
      Instant at = slot(next, programme, now, until);
      if (at == null) break;
      out.add(new Planned(programme, at));
      next = next.after(programme, at);
    }
    return out;
  }

  /** The first pass from `now` at which a letter of `programme` is due, in the evening and apart from engagement; null — none before `until`. */
  private static Instant slot(Family family, InfoProgramme programme, Instant now, Instant until) {
    Instant quiet = family.lastPlay() != null ? family.lastPlay() : family.since();
    Instant last = family.lastOf(programme);
    if (last != null && (quiet == null || last.isAfter(quiet))) quiet = last;
    if (quiet == null) return null;
    Instant due = quiet.plus(programme.getPause());
    long step = PASS.toMillis();
    long from = Math.max(due.toEpochMilli(), now.toEpochMilli());
    for (Instant at = Instant.ofEpochMilli((from + step - 1) / step * step); at.isBefore(until); at = at.plus(PASS)) {
      if (evening(at, family.zone()) && apartFromEngagement(at, family.zone(), family.engagement())) return at;
    }
    return null;
  }

  /** The days with play after seeing `lastPlay`: one more when it fell on a day later than `lastDay`. */
  public static int playDaysAfter(int playDays, LocalDate lastDay, Instant lastPlay, ZoneId zone) {
    if (lastPlay == null) return playDays;
    LocalDate day = lastPlay.atZone(zone).toLocalDate();
    return lastDay == null || day.isAfter(lastDay) ? playDays + 1 : playDays;
  }

  /** The topics kept on the contact. */
  public static Set<String> topics(String kept) {
    Set<String> out = new LinkedHashSet<>();
    if (kept == null) return out;
    for (String one : kept.split(SEPARATOR)) if (!one.isBlank()) out.add(one.trim());
    return out;
  }

  public static String keep(Set<String> topics) {
    return String.join(SEPARATOR, topics);
  }
}
