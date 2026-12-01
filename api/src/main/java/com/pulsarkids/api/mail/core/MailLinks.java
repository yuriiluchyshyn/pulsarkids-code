package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.model.MailAnswer;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.model.BillingPeriod;
import com.pulsarkids.api.model.Lang;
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

  /** The parents' sign-in with an invitation in it. */
  public static String invite(String token) {
    return parents() + "/parent-login?" + MailFields.REF + "=" + q(token);
  }

  /** The cabinet with the window of plans open, for the games named. */
  public static String plansFor(java.util.List<String> games) {
    return cabinet() + "?openPaywall=1&games=" + q(String.join(",", games));
  }

  private static final String UTM = "utm_source=email&utm_medium=engagement&utm_campaign=";

  /** The payment of Family for a period from an engagement letter, its personal code applied (null — none). */
  public static String family(String step, BillingPeriod period, String code, int children) {
    return parents() + "/parent-login?plan=family&period=" + period.wire() + "&children=" + children + (code == null ? "" : "&offer=" + q(code)) + "&" + UTM + q(step);
  }

  /** The payment of Family from the letter with the survey: the period is chosen there. */
  public static String survey() {
    return parents() + "/parent-login?plan=family&" + UTM + "survey";
  }

  /** The way to the game from an engagement letter: the cabinet, where the children are. */
  public static String play(String step) {
    return cabinet() + "?" + UTM + q(step);
  }

  /** The site's page of plans and prices. */
  public static String pricing(String step, Lang lang) {
    String site = parents().replaceFirst(com.pulsarkids.api.core.Portals.PARENTS_PATH + "$", "");
    return site + "/" + (lang == Lang.EN ? "" : lang.wire() + "/") + "pricing/?" + UTM + q(step);
  }

  /** The page where a letter's question is answered, this answer picked; nothing is recorded until it is sent there. */
  public static String answer(long parentId, MailAnswer answer, Lang lang) {
    return parents() + MailRoutes.ANSWER_PAGE + "?" + MailFields.TOKEN + "=" + q(MailTokens.sign(parentId)) + "&" + MailFields.ANSWER + "=" + answer.wire() + "&" + MailFields.LANG + "=" + lang.wire();
  }

  /** The cabinet itself. */
  public static String cabinet() {
    return parents() + "/parent";
  }
}
