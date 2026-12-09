package com.pulsarkids.api.common.text;

import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** Reading values that come as text from outside (Brevo's attributes, Stripe's metadata): a bad one is null, never an error. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Parse {

  /** An ISO-8601 instant (`2026-12-09T18:30:00Z`), or null. */
  public static Instant instant(String value) {
    try {
      return value == null ? null : Instant.parse(value);
    } catch (DateTimeParseException err) {
      return null;
    }
  }

  /** An ISO-8601 date (`2026-12-09`), or null. */
  public static LocalDate day(String value) {
    try {
      return value == null ? null : LocalDate.parse(value);
    } catch (DateTimeParseException err) {
      return null;
    }
  }

  /** A whole number, spaces around it allowed, or null. */
  public static Integer integer(String value) {
    try {
      return value == null ? null : Integer.valueOf(value.strip());
    } catch (NumberFormatException err) {
      return null;
    }
  }
}
