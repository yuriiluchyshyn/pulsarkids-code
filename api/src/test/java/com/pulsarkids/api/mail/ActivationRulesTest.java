package com.pulsarkids.api.mail;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import com.pulsarkids.api.mail.core.Activation;
import com.pulsarkids.api.mail.model.MailKind;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import org.junit.jupiter.api.Test;

/** The rules of the two activation letters (activation-letters.feature) at their edges. */
class ActivationRulesTest {
  private static final ZoneId KYIV = ZoneId.of("Europe/Kyiv");
  /** 14:00 in Kyiv. */
  private static final Instant DAY = ZonedDateTime.of(2026, 12, 10, 14, 0, 0, 0, KYIV).toInstant();

  private static Instant at(Instant from, int minutes) {
    return from.plus(Duration.ofMinutes(minutes));
  }

  private static Activation.Family noChild(Instant start, Instant seen) {
    return new Activation.Family(start, seen, null, false, KYIV, false, false);
  }

  @Test
  void noChildLetterAfterFifteenMinutesAway() {
    assertNull(Activation.due(noChild(DAY, at(DAY, 2)), at(DAY, 14)));
    assertEquals(MailKind.NO_CHILD_REMINDER, Activation.due(noChild(DAY, at(DAY, 2)), at(DAY, 15)));
  }

  @Test
  void noChildLetterWaitsWhileTheParentIsInTheCabinet() {
    assertNull(Activation.due(noChild(DAY, at(DAY, 13)), at(DAY, 16)));
    assertEquals(MailKind.NO_CHILD_REMINDER, Activation.due(noChild(DAY, at(DAY, 13)), at(DAY, 18)));
  }

  @Test
  void noChildLetterGoesOnce() {
    assertNull(Activation.due(new Activation.Family(DAY, null, null, false, KYIV, true, false), at(DAY, 30)));
  }

  @Test
  void aChildMadeInTimeStopsTheFirstAndStartsTheSecond() {
    Instant child = at(DAY, 10);
    Activation.Family family = new Activation.Family(DAY, at(DAY, 10), child, false, KYIV, false, false);
    assertNull(Activation.due(family, at(DAY, 20)));
    assertEquals(MailKind.CHILD_NO_FIRST_GAME, Activation.due(family, at(DAY, 25)));
  }

  @Test
  void playingStopsTheSecond() {
    assertNull(Activation.due(new Activation.Family(DAY, null, DAY, true, KYIV, true, false), at(DAY, 30)));
    assertNull(Activation.due(new Activation.Family(DAY, null, DAY, false, KYIV, true, true), at(DAY, 30)));
  }

  @Test
  void aLetterDueAtNightWaitsTillNine() {
    Instant night = ZonedDateTime.of(2026, 12, 10, 23, 0, 0, 0, KYIV).toInstant();
    Instant nine = ZonedDateTime.of(2026, 12, 11, 9, 0, 0, 0, KYIV).toInstant();
    assertEquals(nine, Activation.sendAt(night, KYIV));
    assertNull(Activation.due(noChild(night, null), at(night, 30)));
    assertEquals(MailKind.NO_CHILD_REMINDER, Activation.due(noChild(night, null), nine));
    Instant early = ZonedDateTime.of(2026, 12, 11, 7, 0, 0, 0, KYIV).toInstant();
    assertEquals(nine, Activation.sendAt(early, KYIV));
    Instant morning = ZonedDateTime.of(2026, 12, 11, 8, 40, 0, 0, KYIV).toInstant();
    assertEquals(morning, Activation.sendAt(morning, KYIV));
  }

  @Test
  void anOldAccountGetsNothing() {
    assertNull(Activation.due(noChild(DAY, null), DAY.plus(Duration.ofDays(3))));
  }
}
