package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.core.Secrets;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The signature of Resend's webhooks (Svix): `svix-signature` holds `v1,<base64>` entries, each an HMAC-SHA256 of
 * `<svix-id>.<svix-timestamp>.<raw body>` with the secret (`whsec_<base64>` — the bytes after the prefix, decoded).
 * A request older or newer than five minutes is refused (a replayed one).
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class WebhookSignature {
  private static final String PREFIX = "whsec_";
  private static final String VERSION = "v1,";
  private static final long TOLERANCE_SECONDS = 300;

  public static String sign(String secret, String id, String timestamp, String body) {
    String key = secret.startsWith(PREFIX) ? secret.substring(PREFIX.length()) : secret;
    byte[] mac = Secrets.hmacSha256(Base64.getDecoder().decode(key), (id + "." + timestamp + "." + body).getBytes(StandardCharsets.UTF_8));
    return VERSION + Base64.getEncoder().encodeToString(mac);
  }

  public static boolean valid(String secret, String id, String timestamp, String signatures, String body, long nowSeconds) {
    if (secret == null || secret.isBlank() || id == null || timestamp == null || signatures == null || body == null) return false;
    long at;
    try {
      at = Long.parseLong(timestamp.strip());
    } catch (NumberFormatException err) {
      return false;
    }
    if (Math.abs(nowSeconds - at) > TOLERANCE_SECONDS) return false;
    String expected;
    try {
      expected = sign(secret.strip(), id, timestamp.strip(), body);
    } catch (IllegalArgumentException err) {
      return false;
    }
    for (String given : signatures.split(" ")) {
      if (MessageDigest.isEqual(expected.getBytes(StandardCharsets.US_ASCII), given.strip().getBytes(StandardCharsets.US_ASCII))) return true;
    }
    return false;
  }
}
