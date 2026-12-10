package com.pulsarkids.api.mail.model;

import com.pulsarkids.api.mail.model.brevo.BrevoList;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import java.util.Arrays;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * Every letter's template in Brevo (`scripts/brevo-templates.mjs`): one a letter, its three languages inside. A letter
 * of the server chooses its language by the parameter `LANG`; a letter of Brevo's automations reads all it says from
 * the family's contact — `prefix` + the variable's name (`MANAGE_URL` as it is) — and its language from `MAIL_LANG`
 * (`mail/service/brevo/BrevoLetters`). An automation starts when the contact joins `list`. Every name starts with the
 * keyword of its scenario (`START_PROGRAM-…` alike); `legacy` — the name before that, which letters queued earlier carry.
 */
@Getter
@RequiredArgsConstructor
public enum MailTemplate {
  WITHDRAWAL("WITHDRAWAL-receipt", null, null, "withdrawal"),
  LOCKED_GAMES("LOCKED_GAMES-evening", null, null, "locked-games"),
  INACTIVE("INACTIVE-account-deletion", null, null, "inactive"),
  NOTICE("NOTICE-terms-change", null, null, "notice"),
  /** The owner's answer from the admin's «Пошта». */
  ANSWER("OWNER_ANSWER-reply", null, null, "answer"),
  /** A letter of the site's form, to the owner. */
  SITE_LETTER("SITE_LETTER-to-owner", null, null, "site-letter"),
  DEMO_STARTED("DEMO-started", "DEMO_", BrevoList.DEMO_LETTER, "demo-started"),
  DIGEST("WEEKLY_REPORT-digest", "WEEK_", BrevoList.WEEK, "digest"),
  PLAN_WELCOME("PLAN_WELCOME-new-plan", "PLAN_", BrevoList.NEW_PLAN, "plan-welcome"),
  /** The activation letters (`mail/service/letters/ActivationLetters`): no child yet, and a child who has not played. */
  NO_CHILD_REMINDER("NO_CHILD_REMINDER-add-a-child", null, null, "no-child-reminder"),
  CHILD_NO_FIRST_GAME("CHILD_NO_FIRST_GAME-start-playing", null, null, "child-no-first-game"),
  /** The engagement days: Brevo's automations «Залучення · день N» send them; the attributes are `EngagementService`'s. */
  ENGAGEMENT_DAY_ZERO("ENGAGEMENT-day-zero", null, BrevoList.ENGAGEMENT_0, "engagement-day-zero"),
  ENGAGEMENT_DAY_ONE("ENGAGEMENT-day-one", null, BrevoList.ENGAGEMENT_1, "engagement-day-one"),
  ENGAGEMENT_DAY_THREE("ENGAGEMENT-day-three", null, BrevoList.ENGAGEMENT_3, "engagement-day-three"),
  ENGAGEMENT_DAY_SEVEN("ENGAGEMENT-day-seven", null, BrevoList.ENGAGEMENT_7, "engagement-day-seven"),
  ENGAGEMENT_DAY_FOURTEEN("ENGAGEMENT-day-fourteen", null, BrevoList.ENGAGEMENT_14, "engagement-day-fourteen");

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
  private final String legacy;

  /** The contact attribute of a variable of an automation's letter. */
  public String attribute(String variable) {
    return MANAGE_URL.equals(variable) ? variable : prefix + variable;
  }

  /**
   * The template a name stands for — also the name of a letter queued before a template held its three languages
   * (`inactive-uk`) or before it began with its scenario's keyword (`inactive`); null when there is none.
   */
  public static MailTemplate of(String name) {
    if (name == null) return null;
    String bare = langOf(name) == null ? name : name.substring(0, name.lastIndexOf(LANG_MARK));
    return Arrays.stream(values()).filter((one) -> one.brevoName.equals(bare) || one.legacy.equals(bare)).findFirst().orElse(null);
  }

  /** The language a name of a queued letter carried (`inactive-uk`), or null. */
  public static Lang langOf(String name) {
    int cut = name == null ? -1 : name.lastIndexOf(LANG_MARK);
    return cut < 0 ? null : Wire.of(Lang.class, name.substring(cut + 1));
  }
}
