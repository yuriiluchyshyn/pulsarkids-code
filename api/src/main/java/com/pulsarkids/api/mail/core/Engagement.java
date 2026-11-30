package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.mail.model.EngagementBlock;
import com.pulsarkids.api.mail.model.EngagementStep;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The rules of the engagement programme with no Spring and no database in them
 * (docs/specs/features/engagement-letters.feature): who may get its letters and on which evening each one goes.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Engagement {
  public static final LocalTime FROM = LocalTime.of(18, 0);
  public static final LocalTime UNTIL = LocalTime.of(20, 30);
  /** A letter planned for the last minute still goes with the pass after it. */
  private static final Duration GRACE = Duration.ofMinutes(15);
  /** A new account's first letter comes no sooner than this. */
  private static final Duration AFTER_SIGN_UP = Duration.ofHours(3);
  /** Accounts made before this moment were never asked for a consent; the owner decided they get the letters. */
  public static final Instant ASKED_SINCE = Instant.parse("2026-11-30T22:00:00Z");
  /** Where no consent is needed first, only a way to refuse; everywhere else, and for an unknown country, it is. */
  private static final Set<String> NO_CONSENT_NEEDED = Set.of("ua", "us");
  private static final Map<String, ZoneId> COUNTRY_ZONE = Map.of(
      "ua", ZoneId.of("Europe/Kyiv"), "pl", ZoneId.of("Europe/Warsaw"), "us", ZoneId.of("America/New_York"), "ca", ZoneId.of("America/Toronto"));
  /** How many evenings in a row a refused letter is tried. */
  public static final int MAX_TRIES = 3;

  /** The programme as the owner set it: on or off, and when it was last switched on. */
  public record Programme(boolean on, Instant since) {
    public static final Programme OFF = new Programme(false, null);
  }

  /** What the rules know of an account. `startedAt` / `stoppedAt` — the owner's; `free` — on the free plan. */
  public record Account(Instant createdAt, String country, ZoneId zone, boolean offers, boolean disabled, Instant consentAt,
      Instant startedAt, Instant stoppedAt) {
    public boolean existing() {
      return createdAt != null && createdAt.isBefore(ASKED_SINCE);
    }
  }

  /** A letter of the programme that went, or was refused by Resend. */
  public record Sent(EngagementStep step, Instant at, boolean ok) {}

  /** A letter to come. */
  public record Planned(EngagementStep step, Instant at) {}

  public static ZoneId zoneOf(String name, String country) {
    if (Digest.knownZone(name)) return Digest.zoneOf(name);
    ZoneId byCountry = country == null ? null : COUNTRY_ZONE.get(country.toLowerCase(Locale.ROOT));
    return byCountry == null ? Digest.DEFAULT_ZONE : byCountry;
  }

  public static boolean consentNeeded(String country) {
    return country == null || !NO_CONSENT_NEEDED.contains(country.toLowerCase(Locale.ROOT));
  }

  /** Whether the account's consent is enough: given, not needed, or the account is older than the question. */
  public static boolean consented(Account account) {
    return account.consentAt() != null || account.existing() || !consentNeeded(account.country());
  }

  /** Why nothing goes to this account — everything but its plan; null — nothing in the way. */
  public static EngagementBlock blocked(Programme programme, Account account) {
    if (account.disabled()) return EngagementBlock.DISABLED;
    if (!account.offers()) return EngagementBlock.OPTED_OUT;
    if (!consented(account)) return EngagementBlock.NO_CONSENT;
    if (account.stoppedAt() != null) return EngagementBlock.STOPPED;
    if (!programme.on()) return EngagementBlock.OFF;
    return null;
  }

  /** The letters that count: those since the owner last began the programme anew. */
  private static List<Sent> counted(Account account, List<Sent> sent) {
    return account.startedAt() == null ? sent : sent.stream().filter((s) -> !s.at().isBefore(account.startedAt())).toList();
  }

  /** The letters still to come, with their moments; empty — the programme is over. */
  public static List<Planned> plan(Programme programme, Account account, List<Sent> journal, Instant now) {
    List<Sent> sent = counted(account, journal);
    List<Planned> out = new ArrayList<>();
    Instant last = sent.stream().filter(Sent::ok).map(Sent::at).max(Instant::compareTo).orElse(null);
    for (EngagementStep step : EngagementStep.values()) {
      if (sent.stream().anyMatch((s) -> s.ok() && s.step() == step)) continue;
      Instant due = last == null ? first(account) : evening(last.atZone(account.zone()).toLocalDate().plusDays(Math.max(1, step.getGapDays())), account.zone());
      if (out.isEmpty()) due = latest(due, afterSwitchOn(programme, account, last), afterRefusal(account, sent, step));
      // Come due and it is the evening: now; else the nearest evening there is.
      boolean goesNow = !due.isAfter(now) && evening(now, account.zone());
      Instant at = goesNow ? now : slot(latest(due, now), account.zone());
      out.add(new Planned(step, at));
      last = at;
    }
    return out;
  }

  /** Whether the letter that comes first was refused too many times. */
  public static boolean givenUp(Account account, List<Sent> journal, EngagementStep step) {
    return refusals(account, counted(account, journal), step) >= MAX_TRIES;
  }

  private static long refusals(Account account, List<Sent> sent, EngagementStep step) {
    return sent.stream().filter((s) -> !s.ok() && s.step() == step).map((s) -> s.at().atZone(account.zone()).toLocalDate()).distinct().count();
  }

  /** The first letter: three hours after the sign-up, the evening after the consent or after the owner's start. */
  private static Instant first(Account account) {
    if (account.startedAt() != null) return account.startedAt();
    Instant from = account.createdAt().plus(AFTER_SIGN_UP);
    return account.consentAt() != null && !account.existing() && consentNeeded(account.country()) ? latest(from, account.consentAt()) : from;
  }

  /** An account that was here when the programme was switched on waits for the next evening after it. */
  private static Instant afterSwitchOn(Programme programme, Account account, Instant last) {
    Instant since = programme.since();
    if (since == null || !account.createdAt().isBefore(since)) return null;
    if (account.startedAt() != null && account.startedAt().isAfter(since)) return null;
    if (last != null && last.isAfter(since)) return null;
    return evening(since.atZone(account.zone()).toLocalDate().plusDays(1), account.zone());
  }

  private static Instant afterRefusal(Account account, List<Sent> sent, EngagementStep step) {
    Instant refused = sent.stream().filter((s) -> !s.ok() && s.step() == step).map(Sent::at).max(Instant::compareTo).orElse(null);
    return refused == null ? null : evening(refused.atZone(account.zone()).toLocalDate().plusDays(1), account.zone());
  }

  private static Instant latest(Instant... moments) {
    Instant out = null;
    for (Instant at : moments) if (at != null && (out == null || at.isAfter(out))) out = at;
    return out;
  }

  private static Instant evening(LocalDate day, ZoneId zone) {
    return day.atTime(FROM).atZone(zone).toInstant();
  }

  /** The moment itself when it is in the evening's hours, else the nearest evening after it. */
  static Instant slot(Instant due, ZoneId zone) {
    ZonedDateTime local = due.atZone(zone);
    if (local.toLocalTime().isBefore(FROM)) return evening(local.toLocalDate(), zone);
    return local.toLocalTime().isAfter(UNTIL) ? evening(local.toLocalDate().plusDays(1), zone) : due;
  }

  /** It is the evening where the parents are. */
  public static boolean evening(Instant now, ZoneId zone) {
    ZonedDateTime local = now.atZone(zone);
    ZonedDateTime from = local.with(FROM);
    return !local.isBefore(from) && !local.isAfter(local.with(UNTIL).plus(GRACE));
  }

  /** The planned letter goes now: the rules are asked at each pass, so one planned for «now» has come due. */
  public static boolean due(Planned planned, Instant now, ZoneId zone) {
    return evening(now, zone) && !planned.at().isAfter(now);
  }

  /**
   * The end of the code of day 1: the end of the day its reminder (day 3) comes, where the family is.
   */
  public static Instant codeUntil(Instant now, ZoneId zone) {
    return now.atZone(zone).toLocalDate().plusDays(EngagementStep.DAY_3.getGapDays() + 1L).atStartOfDay(zone).toInstant();
  }
}
