package com.pulsarkids.api.service;

/**
 * A letter Stripe's events call for (`BillingNoticeService`), handed to the mail module as an application event: the
 * billing services name what to say and to whom, `mail/service/BillingLetterSender` sends it (and journals it). So
 * billing does not depend on the mail module, which itself reads billing's services.
 *
 * `owner` — to the owner's mailbox (`FEEDBACK_TO`, sent from the owner's sender), else to the family (`to`).
 * `event` — Stripe's event, named in the log when the letter cannot go.
 */
public record BillingLetter(boolean owner, String to, String subject, String text, String event) {
  public static BillingLetter toFamily(String to, String subject, String text, String event) {
    return new BillingLetter(false, to, subject, text, event);
  }

  public static BillingLetter toOwner(String subject, String text, String event) {
    return new BillingLetter(true, null, subject, text, event);
  }
}
