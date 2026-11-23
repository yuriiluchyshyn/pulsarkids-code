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
  DIGEST_OPEN("mail.digest.open"),
  FOOTER_WHY("mail.footer.why"),
  FOOTER_MANAGE("mail.footer.manage"),
  FOOTER_UNSUBSCRIBE("mail.footer.unsubscribe"),
  PREVIEW_PREFIX("mail.preview.prefix"),
  REFERRAL_SUBJECT("mail.referral.subject"),
  REFERRAL_TITLE("mail.referral.title"),
  REFERRAL_HELLO("mail.referral.hello"),
  REFERRAL_HELLO_NAMED("mail.referral.helloNamed"),
  REFERRAL_BODY("mail.referral.body"),
  REFERRAL_HOW("mail.referral.how"),
  REFERRAL_CTA("mail.referral.cta"),
  REFERRAL_WHY("mail.referral.why"),
  REFERRAL_STOP("mail.referral.stop");

  private final String key;
}
