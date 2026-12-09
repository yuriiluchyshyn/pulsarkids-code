package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.mail.model.programmes.InactiveState;
import com.pulsarkids.api.mail.model.MailStatus;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** Accounts nobody opens: told after 23 months, deleted after 24 and at least 30 days after the letter went. No Spring, no database. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Inactive {
  public static final int WARN_MONTHS = 23;
  public static final int DELETE_MONTHS = 24;
  public static final Duration NOTICE = Duration.ofDays(30);

  /** The warning of an account, newest; `returned` — the recipient's mail gave it back. */
  public record Warning(MailStatus status, Instant createdAt, Instant sentAt, boolean returned) {}

  private static Instant after(Instant at, int months) {
    return at.atZone(ZoneOffset.UTC).plusMonths(months).toInstant();
  }

  /** The first moment the account may be deleted. */
  public static Instant deleteAt(Instant seen, Instant told) {
    Instant byAge = after(seen, DELETE_MONTHS);
    Instant byLetter = told.plus(NOTICE);
    return byAge.isAfter(byLetter) ? byAge : byLetter;
  }

  /** `warning` — null when there is none; one made before the family was last here does not count. */
  public static InactiveState stateOf(Instant seen, Warning warning, Instant now) {
    if (now.isBefore(after(seen, WARN_MONTHS))) return InactiveState.ACTIVE;
    if (warning == null || !warning.createdAt().isAfter(seen)) return InactiveState.WARN;
    if (warning.returned()) return InactiveState.UNDELIVERED;
    return switch (warning.status()) {
      case PENDING -> InactiveState.QUEUED;
      case SENT -> warning.sentAt() == null || now.isBefore(deleteAt(seen, warning.sentAt())) ? InactiveState.WARNED : InactiveState.DELETE;
      default -> InactiveState.UNDELIVERED;
    };
  }
}
