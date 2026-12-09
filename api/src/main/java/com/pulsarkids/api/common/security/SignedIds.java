package com.pulsarkids.api.common.security;

import com.pulsarkids.api.common.env.Env;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Base64;

/**
 * A short signed token for one purpose: `<id>.<signature>`, the signature an HMAC-SHA256 of JWT_SECRET over the
 * purpose and the id, cut to {@link #SIGNATURE_BYTES}. It never expires and is never a session (`Auth.verify` rejects
 * it: no JWT shape); each kind of link has a purpose of its own, so a token of one never opens another
 * (`mail/core/MailTokens`, `core/demo/DemoTokens`).
 */
public final class SignedIds {
  /** 128 bits of the signature are plenty for a link and keep it short. */
  public static final int SIGNATURE_BYTES = 16;
  private static final String DOT = ".";
  private static final Base64.Encoder B64 = Base64.getUrlEncoder().withoutPadding();
  private static final Base64.Decoder UNB64 = Base64.getUrlDecoder();

  private final String purpose;

  public SignedIds(String purpose) {
    this.purpose = purpose;
  }

  /** The signature of any text under this purpose, url-safe Base64. */
  public String signText(String text) {
    return B64.encodeToString(signature(text));
  }

  /** Whether `token` is this purpose's signature of `text`. */
  public boolean verifyText(String text, String token) {
    if (text == null || token == null) return false;
    try {
      return MessageDigest.isEqual(signature(text), UNB64.decode(token.strip()));
    } catch (IllegalArgumentException err) {
      return false;
    }
  }

  public String sign(long id) {
    return id + DOT + signText(Long.toString(id));
  }

  /** The id a token was made for, or null when it is not one of this purpose. */
  public Long verify(String token) {
    if (token == null) return null;
    int dot = token.indexOf(DOT);
    if (dot <= 0) return null;
    try {
      long id = Long.parseLong(token.substring(0, dot));
      return MessageDigest.isEqual(signature(Long.toString(id)), UNB64.decode(token.substring(dot + 1))) ? id : null;
    } catch (IllegalArgumentException err) {
      return null;
    }
  }

  private byte[] signature(String text) {
    byte[] full = Secrets.hmacSha256(Env.jwtSecret().getBytes(StandardCharsets.UTF_8), (purpose + text).getBytes(StandardCharsets.UTF_8));
    return Arrays.copyOf(full, SIGNATURE_BYTES);
  }
}
