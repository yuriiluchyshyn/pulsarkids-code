package com.pulsarkids.api.core.child;

import com.pulsarkids.api.common.security.Secrets;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.concurrent.locks.ReentrantLock;
import java.util.regex.Pattern;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import org.bouncycastle.crypto.generators.Argon2BytesGenerator;
import org.bouncycastle.crypto.params.Argon2Parameters;

/**
 * A child's PIN as it is kept: `v1.<salt>.<hash>` — Argon2id over the PIN keyed with a secret of the server
 * (`Secrets.keyed`). A PIN is at most 10 000 values, so the salt alone would not save it: without the server's
 * secret, which is not in the database, a copy of the database cannot be searched through.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Pins {
  private static final String V1 = "v1";
  private static final String PURPOSE = "child-pin.v1";
  private static final Pattern VALID = Pattern.compile("^\\d{4}$");
  private static final int SALT_BYTES = 16;
  private static final int HASH_BYTES = 32;
  private static final int MEMORY_KB = 19_456;
  private static final int PASSES = 2;
  private static final Base64.Encoder B64 = Base64.getUrlEncoder().withoutPadding();
  private static final Base64.Decoder UNB64 = Base64.getUrlDecoder();
  private static final SecureRandom RANDOM = new SecureRandom();
  /** Not `synchronized`: a virtual thread waiting on a monitor holds its carrier (Java 21). */
  private static final ReentrantLock ONE_AT_A_TIME = new ReentrantLock();

  /** What a parent may set now: 4 digits. A 3-digit PIN set before still opens its child (`matches`). */
  public static boolean isValid(String pin) {
    return pin != null && VALID.matcher(pin).matches();
  }

  public static String hash(String pin) {
    byte[] salt = new byte[SALT_BYTES];
    RANDOM.nextBytes(salt);
    return V1 + "." + B64.encodeToString(salt) + "." + B64.encodeToString(derive(pin, salt));
  }

  /** False for no PIN kept, an unreadable one and a wrong one alike. */
  public static boolean matches(String pin, String stored) {
    if (pin == null || pin.isEmpty() || stored == null) return false;
    String[] parts = stored.split("\\.", -1);
    if (parts.length != 3 || !V1.equals(parts[0])) return false;
    try {
      return MessageDigest.isEqual(derive(pin, UNB64.decode(parts[1])), UNB64.decode(parts[2]));
    } catch (IllegalArgumentException err) {
      return false;
    }
  }

  /** One at a time: each takes 19 MB, and the server is small. */
  private static byte[] derive(String pin, byte[] salt) {
    ONE_AT_A_TIME.lock();
    try {
      return deriveNow(pin, salt);
    } finally {
      ONE_AT_A_TIME.unlock();
    }
  }

  private static byte[] deriveNow(String pin, byte[] salt) {
    Argon2BytesGenerator argon = new Argon2BytesGenerator();
    argon.init(new Argon2Parameters.Builder(Argon2Parameters.ARGON2_id)
        .withVersion(Argon2Parameters.ARGON2_VERSION_13).withMemoryAsKB(MEMORY_KB).withIterations(PASSES).withParallelism(1)
        .withSalt(salt).build());
    byte[] out = new byte[HASH_BYTES];
    argon.generateBytes(Secrets.keyed(PURPOSE, pin.getBytes(StandardCharsets.UTF_8)), out);
    return out;
  }
}
