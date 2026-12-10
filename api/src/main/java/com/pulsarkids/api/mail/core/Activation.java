package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.mail.model.MailKind;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The rules of the two activation letters (docs/specs/features/activation-letters.feature), with no database and no
 * Brevo, so they are tested alone:
 *
 * - `NO_CHILD_REMINDER` — 15 minutes after the account began (its confirmation for a demo made real) it has no child,
 *   and nobody has been in the cabinet for 5 minutes (a parent filling in the wizard right now is not interrupted);
 * - `CHILD_NO_FIRST_GAME` — 15 minutes after the first child was made no child has played.
 *
 * A letter that comes due in the night where the family is (21:30–08:30) waits till 09:00. Each goes once to an
 * account, and only while it is fresh: a moment two days past its time is never caught up (an old account with no child
 * gets nothing the day this went live).
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Activation {
  public static final Duration WAIT = Duration.ofMinutes(15);
  /** No visit to the cabinet this long before the first letter. */
  public static final Duration QUIET = Duration.ofMinutes(5);
  /** A letter later than this after its time is not sent at all. */
  public static final Duration FRESH = Duration.ofDays(2);
  static final LocalTime NIGHT_FROM = LocalTime.of(21, 30);
  static final LocalTime NIGHT_TO = LocalTime.of(8, 30);
  static final LocalTime MORNING = LocalTime.of(9, 0);

  /**
   * What is known of a family: `start` — when the account began; `lastSeen` — its last visit (null — none counted);
   * `firstChild` — when its first child was made (null — none); `played` — a child of it has played;
   * `noChildSent` / `firstGameSent` — the letters it already got.
   */
  public record Family(Instant start, Instant lastSeen, Instant firstChild, boolean played, ZoneId zone,
      boolean noChildSent, boolean firstGameSent) {}

  /** The letter due for the family now, or null. */
  public static MailKind due(Family family, Instant now) {
    if (family.firstChild() == null) {
      if (family.noChildSent() || family.start() == null) return null;
      Instant at = sendAt(family.start().plus(WAIT), family.zone());
      boolean away = family.lastSeen() == null || !family.lastSeen().isAfter(now.minus(QUIET));
      return ready(at, now) && away ? MailKind.NO_CHILD_REMINDER : null;
    }
    if (family.played() || family.firstGameSent()) return null;
    return ready(sendAt(family.firstChild().plus(WAIT), family.zone()), now) ? MailKind.CHILD_NO_FIRST_GAME : null;
  }

  private static boolean ready(Instant at, Instant now) {
    return !now.isBefore(at) && now.isBefore(at.plus(FRESH));
  }

  /** When a letter that came due at `due` goes: at once by day, at 09:00 when it came due in the night. */
  public static Instant sendAt(Instant due, ZoneId zone) {
    ZonedDateTime local = due.atZone(zone);
    LocalTime time = local.toLocalTime();
    if (!time.isBefore(NIGHT_FROM)) return local.toLocalDate().plusDays(1).atTime(MORNING).atZone(zone).toInstant();
    if (time.isBefore(NIGHT_TO)) return local.toLocalDate().atTime(MORNING).atZone(zone).toInstant();
    return due;
  }
}
