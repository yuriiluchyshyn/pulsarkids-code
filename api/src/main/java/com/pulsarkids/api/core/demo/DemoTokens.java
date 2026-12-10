package com.pulsarkids.api.core.demo;

import com.pulsarkids.api.common.security.SignedIds;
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
  private static final SignedIds IDS = new SignedIds("pulsar-demo-resume:");

  public static String sign(long parentId) {
    return IDS.sign(parentId);
  }

  /** The account a token was made for, or null when it is not one of ours. */
  public static Long verify(String token) {
    return IDS.verify(token);
  }
}
