package com.pulsarkids.api.mail.model;

import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import java.util.Arrays;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * Every letter's template in Brevo (`scripts/brevo-templates.mjs`): one a letter, its three languages inside. A letter
 * of the server chooses its language by the parameter `LANG`; a letter of Brevo's automations reads all it says from
 * the family's contact — `prefix` + the variable's name (`MANAGE_URL` as it is) — and its language from `MAIL_LANG`
 * (`mail/service/BrevoLetters`). An automation starts when the contact joins `list`.
 */
@Getter
@RequiredArgsConstructor
public enum MailTemplate {
  WITHDRAWAL("withdrawal", null, null),
  LOCKED_GAMES("locked-games", null, null),
  INACTIVE("inactive", null, null),
  NOTICE("notice", null, null),
  /** The owner's answer from the admin's «Пошта». */
  ANSWER("answer", null, null),
  /** A letter of the site's form, to the owner. */
  SITE_LETTER("site-letter", null, null),
  DEMO_STARTED("demo-started", "DEMO_", BrevoList.DEMO_LETTER),
  DIGEST("digest", "WEEK_", BrevoList.WEEK),
  PLAN_WELCOME("plan-welcome", "PLAN_", BrevoList.NEW_PLAN),
  /** The engagement days: Brevo's automations «Залучення · день N» send them; the attributes are `EngagementService`'s. */
  ENGAGEMENT_DAY_ZERO("engagement-day-zero", null, BrevoList.ENGAGEMENT_0),
  ENGAGEMENT_DAY_ONE("engagement-day-one", null, BrevoList.ENGAGEMENT_1),
  ENGAGEMENT_DAY_THREE("engagement-day-three", null, BrevoList.ENGAGEMENT_3),
  ENGAGEMENT_DAY_SEVEN("engagement-day-seven", null, BrevoList.ENGAGEMENT_7),
  ENGAGEMENT_DAY_FOURTEEN("engagement-day-fourteen", null, BrevoList.ENGAGEMENT_14);

  /** The parameter a letter of the server names its language by. */
  public static final String LANG = "LANG";
  /** The variable every letter of a mailing has, kept on the contact as it is. */
  public static final String MANAGE_URL = "MANAGE_URL";
  /** The variable a letter of an automation keeps its subject in. */
  public static final String SUBJECT = "SUBJECT";
  private static final char LANG_MARK = '-';

  private final String brevoName;
  private final String prefix;
  private final BrevoList list;

  /** The contact attribute of a variable of an automation's letter. */
  public String attribute(String variable) {
    return MANAGE_URL.equals(variable) ? variable : prefix + variable;
  }

  /**
   * The template a name stands for — also the name of a letter queued before a template held its three languages
   * (`inactive-uk`); null when there is none.
   */
  public static MailTemplate of(String name) {
    if (name == null) return null;
    String bare = langOf(name) == null ? name : name.substring(0, name.lastIndexOf(LANG_MARK));
    return Arrays.stream(values()).filter((one) -> one.brevoName.equals(bare)).findFirst().orElse(null);
  }

  /** The language a name of a queued letter carried (`inactive-uk`), or null. */
  public static Lang langOf(String name) {
    int cut = name == null ? -1 : name.lastIndexOf(LANG_MARK);
    return cut < 0 ? null : Wire.of(Lang.class, name.substring(cut + 1));
  }
}
