package com.pulsarkids.api.core.plans;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneId;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** When a closed game a child keeps touching is told to the parents (docs/specs/features/locked-games.feature). */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class LockedGames {
  public static final int TOUCHES = 3;
  static final Duration AGAIN = Duration.ofDays(3);
  /** One letter an evening: a game that comes due later the same evening waits for the next. */
  static final Duration EVENING = Duration.ofHours(12);
  static final LocalTime FROM = LocalTime.of(19, 0);
  static final LocalTime UNTIL = LocalTime.of(20, 0);

  public static boolean told(int touches, Instant notifiedAt, Instant now) {
    return touches >= TOUCHES && (notifiedAt == null || !now.isBefore(notifiedAt.plus(AGAIN)));
  }

  public static boolean toldThisEvening(Instant notifiedAt, Instant now) {
    return notifiedAt != null && now.isBefore(notifiedAt.plus(EVENING));
  }

  public static boolean evening(Instant now, ZoneId zone) {
    LocalTime at = now.atZone(zone).toLocalTime();
    return !at.isBefore(FROM) && at.isBefore(UNTIL);
  }
}
