package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.common.text.Urls;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.model.MailAnswer;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.Lang;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The addresses a letter carries. A letter is made with no request to read a host from, so the parents' portal is
 * `PARENTS_URL` (`https://pulsarkids.com/parents` when unset); the one-click
 * unsubscribe lives under it too.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class MailLinks {
  /** `https://pulsarkids.com/parents` — the portal's path on the site's domain (`common/env/Portals`). */
  public static String parents() {
    return com.pulsarkids.api.common.env.Portals.parents();
  }


  /** The cabinet's page of the switches, opened by the letter's token — no sign-in needed. */
  public static String manage(long parentId) {
    return parents() + MailRoutes.PAGE + "?" + MailFields.TOKEN + "=" + Urls.encode(MailTokens.sign(parentId));
  }

  /** What a mail client calls to unsubscribe from this kind of letter in one click (RFC 8058). */
  public static String oneClick(long parentId, MailKind kind) {
    return com.pulsarkids.api.common.env.Portals.api() + MailRoutes.UNSUBSCRIBE + "?" + MailFields.TOKEN + "=" + Urls.encode(MailTokens.sign(parentId)) + "&" + MailFields.KIND + "=" + kind.wire();
  }

  /** The parents' sign-in with an invitation in it. */
  public static String invite(String token) {
    return parents() + "/parent-login?" + MailFields.REF + "=" + Urls.encode(token);
  }

  /** The cabinet with the window of plans open, for the games named. */
  public static String plansFor(java.util.List<String> games) {
    return cabinet() + "?openPaywall=1&games=" + Urls.encode(String.join(",", games));
  }

  private static final String UTM = "utm_source=email&utm_medium=engagement&utm_campaign=";
  /** The letter with the survey, as the address of its plans names it. */
  public static final String SURVEY = "survey";

  /** The payment of Family for a period from an engagement letter, its personal code applied (null — none). */
  public static String family(String step, BillingPeriod period, String code, int children) {
    return parents() + "/parent-login?plan=family&period=" + period.wire() + "&children=" + children + (code == null ? "" : "&offer=" + Urls.encode(code)) + "&" + UTM + Urls.encode(step);
  }

  /** The way to the game from an engagement letter: the cabinet, where the children are. */
  public static String play(String step) {
    return cabinet() + "?" + UTM + Urls.encode(step);
  }

  /** The page where a letter's question is answered, this answer picked; nothing is recorded until it is sent there. */
  public static String answer(long parentId, MailAnswer answer, Lang lang) {
    return parents() + MailRoutes.ANSWER_PAGE + "?" + MailFields.TOKEN + "=" + Urls.encode(MailTokens.sign(parentId)) + "&" + MailFields.ANSWER + "=" + answer.wire() + "&" + MailFields.LANG + "=" + lang.wire();
  }

  /** The «Ви почали демо» letter's button: the demo's parents' area, opened without signing in (`core/demo/DemoTokens`). */
  public static String demo(long parentId) {
    return com.pulsarkids.api.common.env.Portals.api() + com.pulsarkids.api.http.Routes.DEMO_RESUME + "?" + com.pulsarkids.api.model.Fields.TOKEN + "=" + Urls.encode(com.pulsarkids.api.core.demo.DemoTokens.sign(parentId));
  }

  /** The letter's second button: the same way in, then Family's payment for a year (the code by email first). */
  public static String demoFamily(long parentId) {
    return demo(parentId) + "&" + com.pulsarkids.api.model.Fields.NEXT + "=" + com.pulsarkids.api.model.plans.PlanTier.FAMILY.wire();
  }

  /** The way to the game from a letter of an information programme (`InfoProgramme`): the cabinet, where the children are. */
  public static String programme(com.pulsarkids.api.mail.model.programmes.InfoProgramme programme, String topic) {
    return cabinet() + "?utm_source=email&utm_medium=" + programme.getKind().wire() + "&utm_campaign=" + Urls.encode(topic);
  }

  /** The way to the game from a letter of PLAN_RHYTHM: the cabinet, with the stage and the game it came from. */
  public static String rhythm(com.pulsarkids.api.mail.model.programmes.RhythmStage stage, String slug) {
    return cabinet() + "?utm_source=email&utm_medium=" + com.pulsarkids.api.mail.model.MailKind.PLAN_RHYTHM.wire() + "&utm_campaign=" + Urls.encode(slug)
        + "&utm_content=" + Urls.encode(stage.wire());
  }

  /** The way to the game from a letter of DISCOVER: the cabinet, with the topic it came from. */
  public static String discover(String topic) {
    return cabinet() + "?utm_source=email&utm_medium=" + com.pulsarkids.api.mail.model.MailKind.DISCOVER.wire() + "&utm_campaign=" + Urls.encode(topic);
  }

  /** The cabinet itself. */
  public static String cabinet() {
    return parents() + "/parent";
  }
}
