package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.model.MailKind;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The addresses a letter carries. A letter is made with no request to read a host from, so the parents' portal is
 * `PARENTS_URL` (`https://pulsarkids.com/parents` when unset); the one-click
 * unsubscribe lives under it too.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class MailLinks {
  /** `https://pulsarkids.com/parents` — the portal's path on the site's domain (`core/Portals`). */
  public static String parents() {
    return com.pulsarkids.api.core.Portals.parents();
  }

  private static String q(String value) {
    return URLEncoder.encode(value, StandardCharsets.UTF_8);
  }

  /** The cabinet's page of the switches, opened by the letter's token — no sign-in needed. */
  public static String manage(long parentId) {
    return parents() + MailRoutes.PAGE + "?" + MailFields.TOKEN + "=" + q(MailTokens.sign(parentId));
  }

  /** What a mail client calls to unsubscribe from this kind of letter in one click (RFC 8058). */
  public static String oneClick(long parentId, MailKind kind) {
    return com.pulsarkids.api.core.Portals.api() + MailRoutes.UNSUBSCRIBE + "?" + MailFields.TOKEN + "=" + q(MailTokens.sign(parentId)) + "&" + MailFields.KIND + "=" + kind.wire();
  }

  /** The page that stops our letters to an address that is no account (`/parent/mail?e=…&s=…`). */
  public static String stopFor(String address) {
    return parents() + MailRoutes.PAGE + "?" + MailFields.ADDRESS_PARAM + "=" + q(address) + "&" + MailFields.SIGNATURE + "=" + q(MailTokens.signAddress(address));
  }

  /** The one-click stop of a letter to such an address (RFC 8058). */
  public static String oneClickStop(String address) {
    return com.pulsarkids.api.core.Portals.api() + MailRoutes.UNSUBSCRIBE + "?" + MailFields.ADDRESS_PARAM + "=" + q(address) + "&" + MailFields.SIGNATURE + "=" + q(MailTokens.signAddress(address));
  }

  /** The parents' sign-in with an invitation in it. */
  public static String invite(String token) {
    return parents() + "/parent-login?" + MailFields.REF + "=" + q(token);
  }

  /** The cabinet with the window of plans open, for the games named. */
  public static String plansFor(java.util.List<String> games) {
    return cabinet() + "?openPaywall=1&games=" + q(String.join(",", games));
  }

  /** The payment of Family from an engagement letter; with a personal code — of the year, the code applied. */
  public static String family(String step, String code, int children) {
    return parents() + "/parent-login?plan=family" + (code == null ? "" : "&period=year&children=" + children + "&offer=" + q(code))
        + "&utm_source=email&utm_medium=engagement&utm_campaign=" + q(step);
  }

  /** The cabinet itself. */
  public static String cabinet() {
    return parents() + "/parent";
  }
}
