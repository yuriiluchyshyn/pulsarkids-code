package com.pulsarkids.api.common.text;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.time.Instant;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class ParseTest {
  @Test
  void aBadValueIsNullNeverAnError() {
    assertEquals(Instant.parse("2026-12-09T18:30:00Z"), Parse.instant("2026-12-09T18:30:00Z"));
    assertNull(Parse.instant("yesterday"));
    assertNull(Parse.instant(null));
    assertEquals(LocalDate.of(2026, 12, 9), Parse.day("2026-12-09"));
    assertNull(Parse.day("2026-12-09T10:00:00Z"));
    assertNull(Parse.day(null));
    assertEquals(12, Parse.integer(" 12 "));
    assertNull(Parse.integer("12.5"));
    assertNull(Parse.integer(null));
    assertEquals("a+b%26c", Urls.encode("a b&c"));
  }
}
