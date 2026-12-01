package com.pulsarkids.api.mail.model;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/** The words of the mail module's letters, kept in `messages_<lang>.properties` under `key` (read through `Messages`). */
@Getter
@RequiredArgsConstructor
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
  ENGAGEMENT_TRIAL("mail.engagement.trial"),
  ENGAGEMENT_MONTH("mail.engagement.month"),
  ENGAGEMENT_CAMPAIGN("mail.engagement.campaign"),
  ENGAGEMENT_CANCEL("mail.engagement.cancel"),
  ENGAGEMENT_CODE("mail.engagement.code"),
  ENGAGEMENT_CODE_REMINDER("mail.engagement.codeReminder"),
  ENGAGEMENT_BUTTON("mail.engagement.button"),
  ENGAGEMENT_BUTTON_CODE("mail.engagement.buttonCode"),
  ENGAGEMENT_PROGRESS("mail.engagement.progress"),
  ENGAGEMENT_NO_PROGRESS("mail.engagement.noProgress"),
  ENGAGEMENT_0_SUBJECT("mail.engagement.0.subject"),
  ENGAGEMENT_0_BODY("mail.engagement.0.body"),
  ENGAGEMENT_1_SUBJECT("mail.engagement.1.subject"),
  ENGAGEMENT_1_SUBJECT_CAMPAIGN("mail.engagement.1.subjectCampaign"),
  ENGAGEMENT_1_BODY("mail.engagement.1.body"),
  ENGAGEMENT_3_SUBJECT("mail.engagement.3.subject"),
  ENGAGEMENT_3_BODY("mail.engagement.3.body"),
  ENGAGEMENT_7_SUBJECT("mail.engagement.7.subject"),
  ENGAGEMENT_7_BODY("mail.engagement.7.body"),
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
}
