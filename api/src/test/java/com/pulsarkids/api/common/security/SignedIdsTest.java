package com.pulsarkids.api.common.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.core.demo.DemoTokens;
import com.pulsarkids.api.mail.core.MailTokens;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Base64;
import org.junit.jupiter.api.Test;

/**
 * The tokens of links already sent in letters must keep working: the formula is written out here the way MailTokens
 * and DemoTokens computed it before they shared SignedIds (2026-12-09), and the tokens must be the same, byte for byte.
 */
class SignedIdsTest {
  private static String before(String purpose, String text) {
    byte[] full = Secrets.hmacSha256(Env.jwtSecret().getBytes(StandardCharsets.UTF_8), (purpose + text).getBytes(StandardCharsets.UTF_8));
    return Base64.getUrlEncoder().withoutPadding().encodeToString(Arrays.copyOf(full, 16));
  }

  @Test
  void theTokensOfSentLettersAreTheSameAsBefore() {
    assertEquals("42." + before("pulsar-mail-unsubscribe:", "42"), MailTokens.sign(42));
    assertEquals("42." + before("pulsar-demo-resume:", "42"), DemoTokens.sign(42));
    assertEquals(before("pulsar-mail-stop:", "mama@example.com"), MailTokens.signAddress("Mama@Example.com"));
  }

  @Test
  void aTokenOpensOnlyWhatItWasMadeFor() {
    assertEquals(42L, MailTokens.verify(MailTokens.sign(42)));
    assertNull(MailTokens.verify(DemoTokens.sign(42)), "a demo token is no unsubscribe token");
    assertNull(DemoTokens.verify(MailTokens.sign(42)));
    assertNull(MailTokens.verify("42.broken"));
    assertNull(MailTokens.verify("x.y"));
    assertNull(MailTokens.verify(null));
    assertTrue(MailTokens.verifyAddress("MAMA@example.com", " " + MailTokens.signAddress("mama@example.com") + " "));
    assertFalse(MailTokens.verifyAddress("tato@example.com", MailTokens.signAddress("mama@example.com")));
    assertFalse(MailTokens.verifyAddress(null, "x"));
  }
}
