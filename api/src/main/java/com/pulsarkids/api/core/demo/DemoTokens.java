package com.pulsarkids.api.core.demo;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.security.Secrets;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Base64;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The token of the «Ви почали демо» letter's button: `<parent id>.<signature>`, an HMAC of JWT_SECRET over a purpose of
 * its own. It opens the parents' area of a demo account straight from the letter (`DemoService.resume`) — only while
 * the account is NOT confirmed: once the address is proved through Auth0 the link leads to the ordinary sign-in, and
 * once the demo is deleted it leads nowhere. It is not a session itself (`Auth.verify` rejects it: no JWT shape).
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class DemoTokens {
  private static final String PURPOSE = "pulsar-demo-resume:";
  private static final String DOT = ".";
  private static final int SIGNATURE_BYTES = 16;
  private static final Base64.Encoder B64 = Base64.getUrlEncoder().withoutPadding();
  private static final Base64.Decoder UNB64 = Base64.getUrlDecoder();

  private static byte[] signature(long parentId) {
    byte[] full = Secrets.hmacSha256(Env.jwtSecret().getBytes(StandardCharsets.UTF_8), (PURPOSE + parentId).getBytes(StandardCharsets.UTF_8));
    return Arrays.copyOf(full, SIGNATURE_BYTES);
  }

  public static String sign(long parentId) {
    return parentId + DOT + B64.encodeToString(signature(parentId));
  }

  /** The account a token was made for, or null when it is not one of ours. */
  public static Long verify(String token) {
    if (token == null) return null;
    int dot = token.indexOf(DOT);
    if (dot <= 0) return null;
    try {
      long id = Long.parseLong(token.substring(0, dot));
      return MessageDigest.isEqual(signature(id), UNB64.decode(token.substring(dot + 1))) ? id : null;
    } catch (IllegalArgumentException err) {
      return null;
    }
  }
}
