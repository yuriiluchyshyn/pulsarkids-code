package com.pulsarkids.api.core.child;

import com.pulsarkids.api.common.security.Attempts;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class PinsTest {
  @Test
  void aNewPinIsFourDigits() {
    assertTrue(Pins.isValid("1234") && Pins.isValid("0000"));
    for (String bad : new String[] {null, "", "12", "123", "12345", "12a4"}) assertFalse(Pins.isValid(bad));
  }

  @Test
  void aThreeDigitPinSetBeforeStillOpensItsChild() {
    assertTrue(Pins.matches("246", Pins.hash("246")));
  }

  @Test
  void onlyTheSamePinMatchesAndEveryHashIsItsOwn() {
    String kept = Pins.hash("1357");
    assertTrue(Pins.matches("1357", kept));
    assertNotEquals(kept, Pins.hash("1357"));
    for (String bad : new String[] {null, "", "1358"}) assertFalse(Pins.matches(bad, kept));
    for (String unreadable : new String[] {null, "", "1357", "v1.a", "v1.*.*", "v2" + kept.substring(2)}) assertFalse(Pins.matches("1357", unreadable));
  }

  @Test
  void theLastTryAllowedStartsTheWait() {
    Attempts attempts = new Attempts(2, 1000);
    attempts.failed("a", 0);
    assertFalse(attempts.blocked("a", 1));
    attempts.failed("a", 500);
    assertTrue(attempts.blocked("a", 1499));
    assertFalse(attempts.blocked("b", 600));
    assertFalse(attempts.blocked("a", 1500));
    attempts.failed("a", 1600);
    assertFalse(attempts.blocked("a", 1601), "the count starts over after the wait");
    attempts.failed("a", 1700);
    attempts.passed("a");
    assertFalse(attempts.blocked("a", 1701));
  }
}
