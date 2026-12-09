package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.common.security.SignedIds;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The token of a letter's «unsubscribe» link: `<parent id>.<signature>`, an HMAC of JWT_SECRET over a purpose of its
 * own. It never expires (an old letter's link must still work) and it is NOT a session: it opens only the parent's
 * mail switches (`MailSubscriptionsController`) and the question of a letter (`MailAnswersController`), never the account — `Auth.verify` rejects it, having no JWT shape.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class MailTokens {
  private static final SignedIds IDS = new SignedIds("pulsar-mail-unsubscribe:");
  private static final SignedIds ADDRESSES = new SignedIds("pulsar-mail-stop:");

  public static String sign(long parentId) {
    return IDS.sign(parentId);
  }

  /** The token of an address that is no account (an invited family): it may only stop our letters to that address. */
  public static String signAddress(String address) {
    return ADDRESSES.signText(address.toLowerCase(java.util.Locale.ROOT));
  }

  public static boolean verifyAddress(String address, String token) {
    return address != null && ADDRESSES.verifyText(address.toLowerCase(java.util.Locale.ROOT), token);
  }

  /** The account a token was made for, or null when it is not one of ours. */
  public static Long verify(String token) {
    return IDS.verify(token);
  }
}
