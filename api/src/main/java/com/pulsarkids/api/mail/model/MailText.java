package com.pulsarkids.api.mail.model;

import com.pulsarkids.api.core.Plural;
import java.util.Arrays;
import java.util.List;
import lombok.Getter;

/** The words of the mail module's letters, kept in `messages_<lang>.properties` under `key` (read through `Messages`). */
@Getter
public enum MailText {
  DIGEST_SUBJECT("mail.digest.subject"),
  DIGEST_SUBJECT_QUIET("mail.digest.subjectQuiet"),
  DIGEST_INTRO("mail.digest.intro"),
  DIGEST_INTRO_QUIET("mail.digest.introQuiet"),
  DIGEST_TASKS("mail.digest.tasks"),
  DIGEST_ARTIFACTS("mail.digest.artifacts"),
  DIGEST_STEPS("mail.digest.steps"),
  DIGEST_NEW_GAMES("mail.digest.newGames"),
  DIGEST_GOAL("mail.digest.goal"),
  DIGEST_QUIET_CHILD("mail.digest.quietChild"),
  LOCKED_SUBJECT("mail.locked.subject"),
  LOCKED_LINE("mail.locked.line"),
  /** Texts with a number keep a key per form (`core/Plural`): `<key>.one|few|many`. */
  ENGAGEMENT_OFFER_TRIAL("mail.engagement.offer.trial", true),
  ENGAGEMENT_MONTH("mail.engagement.month"),
  ENGAGEMENT_MONTHLY("mail.engagement.monthly"),
  ENGAGEMENT_CAMPAIGN("mail.engagement.campaign"),
  ENGAGEMENT_CANCEL("mail.engagement.cancel"),
  ENGAGEMENT_BADGE_TRIAL("mail.engagement.badge.trial", true),
  ENGAGEMENT_BADGE_MONTH("mail.engagement.badge.month"),
  ENGAGEMENT_BADGE_CAMPAIGN("mail.engagement.badge.campaign"),
  ENGAGEMENT_BADGE_PLAN("mail.engagement.badge.plan"),
  ENGAGEMENT_BADGE_CODE("mail.engagement.badge.code"),
  ENGAGEMENT_BADGE_REMINDER("mail.engagement.badge.reminder"),
  ENGAGEMENT_CODE_LABEL("mail.engagement.code.label"),
  ENGAGEMENT_CODE_LINE("mail.engagement.code.line"),
  ENGAGEMENT_CODE_NOTE("mail.engagement.code.note"),
  ENGAGEMENT_CAMPAIGN_LABEL("mail.engagement.campaign.label"),
  ENGAGEMENT_CAMPAIGN_BIG("mail.engagement.campaign.big"),
  ENGAGEMENT_CAMPAIGN_LINE("mail.engagement.campaign.line"),
  ENGAGEMENT_CAMPAIGN_NOTE("mail.engagement.campaign.note"),
  ENGAGEMENT_CODE_REMINDER("mail.engagement.codeReminder"),
  ENGAGEMENT_BUTTON("mail.engagement.button"),
  ENGAGEMENT_BUTTON_TRY("mail.engagement.buttonTry"),
  ENGAGEMENT_BUTTON_CODE("mail.engagement.buttonCode"),
  ENGAGEMENT_PROGRESS("mail.engagement.progress"),
  ENGAGEMENT_NO_PROGRESS("mail.engagement.noProgress"),
  ENGAGEMENT_FREE_GAMES("mail.engagement.freeGames", true),
  ENGAGEMENT_GAMES("mail.engagement.games", true),
  ENGAGEMENT_CHILDREN("mail.engagement.children", true),
  ENGAGEMENT_0_SUBJECT("mail.engagement.0.subject"),
  ENGAGEMENT_0_PLAN("mail.engagement.0.plan"),
  ENGAGEMENT_1_SUBJECT("mail.engagement.1.subject"),
  ENGAGEMENT_1_SUBJECT_CAMPAIGN("mail.engagement.1.subjectCampaign"),
  ENGAGEMENT_1_TITLE("mail.engagement.1.title"),
  ENGAGEMENT_3_SUBJECT("mail.engagement.3.subject"),
  ENGAGEMENT_7_SUBJECT("mail.engagement.7.subject"),
  ENGAGEMENT_7_TITLE("mail.engagement.7.title"),
  ENGAGEMENT_7_PLAN("mail.engagement.7.plan"),
  FOOTER_UNSUBSCRIBE("mail.footer.unsubscribe"),
  PREVIEW_PREFIX("mail.preview.prefix"),
  INACTIVE_SUBJECT("mail.inactive.subject"),
  INACTIVE_BODY("mail.inactive.body"),
  INACTIVE_KEEP("mail.inactive.keep"),
  NOTICE_SUBJECT_TERMS("mail.notice.subject.terms"),
  NOTICE_SUBJECT_PRICE("mail.notice.subject.price"),
  NOTICE_SUBJECT_PRIVACY("mail.notice.subject.privacy"),
  NOTICE_RIGHT_TERMS("mail.notice.right.terms"),
  NOTICE_RIGHT_PRICE("mail.notice.right.price"),
  NOTICE_RIGHT_PRIVACY("mail.notice.right.privacy"),
  NOTICE_FROM("mail.notice.from");

  private final String key;
  /** A text with a number: its words are kept under `key.one`, `key.few` and `key.many` (`core/Plural`). */
  private final boolean plural;

  MailText(String key) {
    this(key, false);
  }

  MailText(String key, boolean plural) {
    this.key = key;
    this.plural = plural;
  }

  /** Every key the text is kept under. */
  public List<String> keys() {
    return plural ? Arrays.stream(Plural.Form.values()).map((form) -> key + form.getSuffix()).toList() : List.of(key);
  }
}
