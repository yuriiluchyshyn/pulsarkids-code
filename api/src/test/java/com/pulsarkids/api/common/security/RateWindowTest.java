package com.pulsarkids.api.common.security;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

/** One caller is held to the limit, the others are not, and a new window forgets. */
class RateWindowTest {
  private static final long START = 1_800_000_000_000L;

  @Test
  void aCallerIsHeldToTheLimitUntilTheWindowEnds() {
    RateWindow window = new RateWindow(2, 60_000);
    assertTrue(window.allow("a", START));
    assertTrue(window.allow("a", START + 1));
    assertFalse(window.allow("a", START + 2));
    assertTrue(window.allow("b", START + 3));
    assertTrue(window.allow("a", START + 60_000));
  }
}
