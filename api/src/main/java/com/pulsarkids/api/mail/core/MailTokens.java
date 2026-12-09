package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.security.Secrets;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Base64;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The token of a letter's «unsubscribe» link: `<parent id>.<signature>`, an HMAC of JWT_SECRET over a purpose of its
 * own. It never expires (an old letter's link must still work) and it is NOT a session: it opens only the parent's
 * mail switches (`MailSubscriptionsController`) and the question of a letter (`MailAnswersController`), never the account — `Auth.verify` rejects it, having no JWT shape.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class MailTokens {
  private static final String PURPOSE = "pulsar-mail-unsubscribe:";
  private static final String DOT = ".";
  /** 128 bits of the signature are plenty for a link and keep it short. */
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

  private static final String ADDRESS_PURPOSE = "pulsar-mail-stop:";

  /** The token of an address that is no account (an invited family): it may only stop our letters to that address. */
  public static String signAddress(String address) {
    byte[] full = Secrets.hmacSha256(Env.jwtSecret().getBytes(StandardCharsets.UTF_8), (ADDRESS_PURPOSE + address.toLowerCase(java.util.Locale.ROOT)).getBytes(StandardCharsets.UTF_8));
    return B64.encodeToString(Arrays.copyOf(full, SIGNATURE_BYTES));
  }

  public static boolean verifyAddress(String address, String token) {
    if (address == null || token == null) return false;
    try {
      return MessageDigest.isEqual(UNB64.decode(signAddress(address)), UNB64.decode(token.strip()));
    } catch (IllegalArgumentException err) {
      return false;
    }
  }

  /** The account a token was made for, or null when it is not one of ours. */
  public static Long verify(String token) {
    if (token == null) return null;
    int dot = token.indexOf(DOT);
    if (dot <= 0) return null;
    try {
      long id = Long.parseLong(token.substring(0, dot));
      byte[] given = UNB64.decode(token.substring(dot + 1));
      return MessageDigest.isEqual(signature(id), given) ? id : null;
    } catch (IllegalArgumentException err) {
      return null;
    }
  }
}
