package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.core.plans.PlanRights;
import com.pulsarkids.api.mail.model.programmes.DiscoverTopic;
import com.pulsarkids.api.model.plans.PlanTier;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collection;
import java.util.EnumSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.random.RandomGenerator;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The rules of the programme DISCOVER with no Spring, no database and no Brevo in them
 * (docs/specs/features/discover-programme.feature): a letter every `PAUSE` to a family whose children play, about what
 * it has not tried yet in the game's settings and the cabinet, kept apart from every other letter of tips and offers.
 * The topics about galaxies go only on the free plan: a paid family hears about games from PLAN_RHYTHM (`Rhythm`).
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Discover {
  public static final String PREFIX = "DISCOVER-";
  /** One letter in this long at most. */
  public static final Duration PAUSE = Duration.ofDays(10);
  /** The children play: one of them played this many days ago or later (by the family's calendar). */
  static final int PLAYING_DAYS = 2;
  /** At least this long after any other letter of tips, offers or welcome (`Family.others`). */
  static final Duration GAP = Duration.ofDays(2);
  /** At most `PER_WEEK` letters of tips and offers (`Family.tips`, DISCOVER's own too) in this long… */
  static final Duration WEEK = Duration.ofDays(7);
  /** …including the one about to go. */
  static final int PER_WEEK = 2;
  /** The engagement letters go these many days after the programme began (scripts/brevo-workflow.mjs). */
  static final List<Integer> ENGAGEMENT_DAYS = List.of(0, 1, 3, 7, 14);
  /** The plans a note may name, the cheapest first. */
  private static final List<PlanTier> PAID = List.of(PlanTier.BASIC, PlanTier.FAMILY, PlanTier.MAX);

  /**
   * What the rules know of a family. `lastPlay` — when a child last played (null — never); `discoverAt` — its last letter
   * of DISCOVER; `returnSent` — the topics of RETURN_PROGRAM it got; `inEngagement` — it is in a list of the engagement
   * programme now; `engagementBegan` — when that programme began for it (null — never); `others` — when the other letters
   * of tips, offers, welcome or closed games went (our journal); `tips` — those of them that count towards `PER_WEEK`;
   * `untried` — the personal topics it has not tried; `paid` — it is on a paid plan: no topic about a galaxy, PLAN_RHYTHM
   * tells it about games.
   */
  public record Family(boolean wanted, boolean paid, ZoneId zone, Instant lastPlay, Instant discoverAt, Set<String> discoverSent, Set<String> returnSent,
      boolean inEngagement, Instant engagementBegan, List<Instant> others, List<Instant> tips, Set<DiscoverTopic> untried) {
    Family after(Instant at) {
      List<Instant> more = new ArrayList<>(tips);
      more.add(at);
      return new Family(wanted, paid, zone, lastPlay, at, discoverSent, returnSent, inEngagement, engagementBegan, others, more, untried);
    }
  }

  /**
   * What the family has used, from our database and its plan. `children` — how many; `galaxies` — of the games its
   * children played (`<galaxy>:<game>` → galaxy); `report` — its plan sends the weekly report.
   */
  public record Usage(boolean goal, int children, boolean limitsChanged, boolean weatherNoted, boolean quickAccess, boolean themePicked,
      boolean report, boolean companionChanged, boolean voiceChanged, Set<String> galaxies) {}

  public record Letter(String topic) {
    public String template() {
      return PREFIX + topic;
    }
  }

  /** The personal topics the family has not tried. */
  public static Set<DiscoverTopic> untried(Usage usage) {
    Set<DiscoverTopic> out = EnumSet.noneOf(DiscoverTopic.class);
    if (!usage.goal()) out.add(DiscoverTopic.FAMILY_GOALS);
    if (usage.children() < 2) out.add(DiscoverTopic.SECOND_CHILD);
    if (!usage.limitsChanged()) out.add(DiscoverTopic.SCREEN_LIMITS);
    if (!usage.weatherNoted()) out.add(DiscoverTopic.WEATHER_DIARY);
    if (!usage.quickAccess()) out.add(DiscoverTopic.QUICK_ACCESS);
    if (!usage.themePicked()) out.add(DiscoverTopic.CHILD_THEME);
    if (!usage.report()) out.add(DiscoverTopic.WEEKLY_REPORT);
    if (!usage.companionChanged()) out.add(DiscoverTopic.COMPANION_SPEED);
    if (!usage.voiceChanged()) out.add(DiscoverTopic.VOICE_CHOICE);
    for (DiscoverTopic one : DiscoverTopic.values()) if (one.getGalaxy() != null && !usage.galaxies().contains(one.getGalaxy())) out.add(one);
    return out;
  }

  /** The topics of DISCOVER: every active template named with its prefix. */
  public static Set<String> pool(Collection<Programmes.Template> templates) {
    Set<String> out = new LinkedHashSet<>();
    for (Programmes.Template one : templates) {
      if (one.active() && one.name() != null && one.name().startsWith(PREFIX) && one.name().length() > PREFIX.length()) out.add(one.name().substring(PREFIX.length()));
    }
    return out;
  }

  /** Whether the children play: one of them played today, yesterday or the day before, by the family's calendar. */
  public static boolean playing(Instant lastPlay, Instant now, ZoneId zone) {
    if (lastPlay == null) return false;
    LocalDate played = lastPlay.atZone(zone).toLocalDate();
    return ChronoUnit.DAYS.between(played, now.atZone(zone).toLocalDate()) <= PLAYING_DAYS;
  }

  /** The letters of the engagement programme as its automations send them. */
  static List<Instant> engagementLetters(Instant began) {
    List<Instant> out = new ArrayList<>();
    if (began != null) for (int day : ENGAGEMENT_DAYS) out.add(began.plus(Duration.ofDays(day)));
    return out;
  }

  /** Every rule of time: evening, not Friday, the pause, the engagement programme over, apart from the others, the weekly cap. */
  static boolean timely(Family family, Instant now) {
    ZoneId zone = family.zone();
    if (!Programmes.evening(now, zone) || now.atZone(zone).getDayOfWeek() == DayOfWeek.FRIDAY) return false;
    if (family.discoverAt() != null && now.isBefore(family.discoverAt().plus(PAUSE))) return false;
    if (family.inEngagement()) return false;
    List<Instant> engagement = engagementLetters(family.engagementBegan());
    Instant since = now.minus(GAP);
    for (Instant at : family.others()) if (at.isAfter(since) && !at.isAfter(now)) return false;
    for (Instant at : engagement) if (at.isAfter(since) && !at.isAfter(now)) return false;
    if (!engagement.isEmpty() && now.isBefore(engagement.get(engagement.size() - 1))) return false;
    Instant week = now.minus(WEEK);
    long recent = family.tips().stream().filter((at) -> at.isAfter(week) && !at.isAfter(now)).count()
        + engagement.stream().filter((at) -> at.isAfter(week) && !at.isAfter(now)).count();
    return recent < PER_WEEK;
  }

  /**
   * The topics the family may get, the personal ones it has not tried first: none it got, none whose twin of
   * RETURN_PROGRAM it got (`DiscoverTopic.returnTwin`, or the same slug); empty — it had them all.
   */
  static List<String> left(Family family, Collection<String> pool) {
    List<String> personal = new ArrayList<>();
    List<String> general = new ArrayList<>();
    for (String topic : new LinkedHashSet<>(pool)) {
      if (family.discoverSent().contains(topic) || family.returnSent().contains(topic)) continue;
      DiscoverTopic known = DiscoverTopic.of(topic);
      if (known != null && known.getGalaxy() != null && family.paid()) continue;
      if (known == null) general.add(topic);
      else if (family.untried().contains(known) && (known.getReturnTwin() == null || !family.returnSent().contains(known.getReturnTwin()))) personal.add(topic);
    }
    return personal.isEmpty() ? general : personal;
  }

  /** The letter due for the family now, or null. `pool` — the topics of the templates active in Brevo. */
  public static Letter decide(Family family, Collection<String> pool, Instant now, RandomGenerator random) {
    if (!family.wanted() || !playing(family.lastPlay(), now, family.zone()) || !timely(family, now)) return null;
    List<String> left = left(family, pool);
    return left.isEmpty() ? null : new Letter(left.get(random.nextInt(left.size())));
  }

  /**
   * When the next letter of DISCOVER goes if the children keep playing: the first pass from `now` at which every rule
   * of time lets it; null — none before `until`, no topic left, or the family wants none.
   */
  public static Instant next(Family family, Collection<String> pool, Instant now, Instant until) {
    if (!family.wanted() || family.inEngagement() || left(family, pool).isEmpty()) return null;
    long step = Programmes.PASS.toMillis();
    for (Instant at = Instant.ofEpochMilli((now.toEpochMilli() + step - 1) / step * step); at.isBefore(until); at = at.plus(Programmes.PASS)) {
      if (timely(family, at)) return at;
    }
    return null;
  }

  /** The cheapest plan that has what the topic tells about, when the family's own does not; null — no note. */
  public static PlanTier planFor(String topic, PlanTier own, Map<PlanTier, PlanRights> rights) {
    DiscoverTopic known = DiscoverTopic.of(topic);
    if (known == null || known.in(rights.get(own))) return null;
    return PAID.stream().filter((tier) -> known.in(rights.get(tier))).findFirst().orElse(null);
  }

  /** The topics of RETURN_PROGRAM the family has had through DISCOVER: the same slugs and their twins. */
  public static Set<String> returnHad(Set<String> discoverSent) {
    Set<String> out = new LinkedHashSet<>(discoverSent);
    for (String topic : discoverSent) {
      DiscoverTopic known = DiscoverTopic.of(topic);
      if (known != null && known.getReturnTwin() != null) out.add(known.getReturnTwin());
    }
    return out;
  }
}
