package com.pulsarkids.api.common.time;

import java.time.DateTimeException;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.IsoFields;
import java.util.Locale;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** ISO weeks where a parent is (`2026-W48`). */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Weeks {
  /** The zone of a parent whose browser has not told one yet. */
  public static final ZoneId DEFAULT_ZONE = ZoneId.of("Europe/Warsaw");

  public static ZoneId zoneOf(String name) {
    if (name == null || name.isBlank()) return DEFAULT_ZONE;
    try {
      return ZoneId.of(name.strip());
    } catch (DateTimeException err) {
      return DEFAULT_ZONE;
    }
  }

  public static String key(Instant now, ZoneId zone) {
    ZonedDateTime local = now.atZone(zone);
    return String.format(Locale.ROOT, "%d-W%02d", local.get(IsoFields.WEEK_BASED_YEAR), local.get(IsoFields.WEEK_OF_WEEK_BASED_YEAR));
  }

  /** The last day (Sunday) of a week `key` made; null — not a key. */
  public static java.time.LocalDate lastDay(String key) {
    try {
      String[] parts = key.split("-W");
      return java.time.LocalDate.of(Integer.parseInt(parts[0]), 1, 4)
          .with(IsoFields.WEEK_OF_WEEK_BASED_YEAR, Integer.parseInt(parts[1])).with(java.time.DayOfWeek.SUNDAY);
    } catch (RuntimeException err) {
      return null;
    }
  }
}
