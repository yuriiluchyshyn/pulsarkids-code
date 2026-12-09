package com.pulsarkids.api.core.account;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.security.Secrets;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Base64;
import java.util.Locale;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Proof that this browser has just proved an address with Auth0's one-time code by email: `<parent id>.<until>.<sig>`,
 * an HMAC of JWT_SECRET over a purpose of its own, the account, the address and the deadline (`TTL`).
 *
 * After the code the parents set a password on Auth0's own sign-up form (we never see it). Auth0 makes that password
 * user unconfirmed and sends its «confirm your email» letter; this proof, brought back to `POST /api/auth/login`, lets
 * the API treat the new password user as confirmed at once (and tell Auth0 so) — the address was proved minutes ago.
 * Not a session (`Auth.verify` rejects it: no JWT shape).
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class CodeProofs {
  private static final String PURPOSE = "pulsar-code-proof:";
  private static final String DOT = ".";
  private static final String SPLIT = "\\.";
  private static final int PARTS = 3;
  private static final int SIGNATURE_BYTES = 16;
  /** How long the way from the code to the password may take. */
  public static final long TTL_SECONDS = 30 * 60;
  private static final Base64.Encoder B64 = Base64.getUrlEncoder().withoutPadding();
  private static final Base64.Decoder UNB64 = Base64.getUrlDecoder();

  private static byte[] signature(long parentId, long until, String email) {
    String signed = PURPOSE + parentId + DOT + until + DOT + email.strip().toLowerCase(Locale.ROOT);
    byte[] full = Secrets.hmacSha256(Env.jwtSecret().getBytes(StandardCharsets.UTF_8), signed.getBytes(StandardCharsets.UTF_8));
    return Arrays.copyOf(full, SIGNATURE_BYTES);
  }

  public static String sign(long parentId, String email) {
    long until = System.currentTimeMillis() / 1000 + TTL_SECONDS;
    return parentId + DOT + until + DOT + B64.encodeToString(signature(parentId, until, email));
  }

  /** The account the proof was made for this address, or null: not ours, another address, or too late. */
  public static Long verify(String proof, String email) {
    if (proof == null || email == null) return null;
    String[] parts = proof.split(SPLIT, -1);
    if (parts.length != PARTS) return null;
    try {
      long id = Long.parseLong(parts[0]);
      long until = Long.parseLong(parts[1]);
      if (System.currentTimeMillis() / 1000 > until) return null;
      return MessageDigest.isEqual(signature(id, until, email), UNB64.decode(parts[2])) ? id : null;
    } catch (IllegalArgumentException err) {
      return null;
    }
  }
}
