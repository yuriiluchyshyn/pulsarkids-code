package com.pulsarkids.api.mail;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The addresses of the mail module (`docs/architecture/emails.md`). A parent's own switches answer a session or the
 * signed token of a letter's «unsubscribe» link; the one-click unsubscribe is what mail clients call (RFC 8058).
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class MailRoutes {
  public static final String SUBSCRIPTIONS = "/api/mail/subscriptions";
  public static final String UNSUBSCRIBE = "/api/mail/unsubscribe";
  /** The answer to a letter's question. */
  public static final String ANSWER = "/api/mail/answer";
  public static final String ADMIN_ANSWERS = "/api/admin/mail-answers";
  public static final String ADMIN_MAIL = "/api/admin/mail";
  public static final String ADMIN_MAILINGS = "/api/admin/mailings";
  public static final String ADMIN_ENGAGEMENT = "/api/admin/engagement";
  /** The information programmes START_PROGRAM / RETURN_PROGRAM (`ProgrammeLetters`). */
  public static final String ADMIN_PROGRAMMES = "/api/admin/programmes";
  public static final String ADMIN_DISCOVER = "/api/admin/discover";
  public static final String ADMIN_PLAN_RHYTHM = "/api/admin/plan-rhythm";
  public static final String ADMIN_NOTICES = "/api/admin/notices";
  public static final String ADMIN_INACTIVE = "/api/admin/inactive";
  /** The letters' templates, read from Brevo. */
  public static final String ADMIN_TEMPLATES = "/api/admin/mail-templates";
  public static final String NOTICES = "/api/notices";
  /** Brevo Inbound's webhook: a letter to `hello@` was received (`?token=BREVO_WEBHOOK_TOKEN`). */
  public static final String INBOUND = "/api/mail/inbound";
  /** Brevo's webhook: a family unsubscribed in one of Brevo's letters (`?token=` — `BREVO_WEBHOOK_TOKEN`). */
  public static final String BREVO = "/api/mail/brevo";
  /** The cabinet's page of the switches — where every letter's «unsubscribe» leads. */
  public static final String PAGE = "/parent/mail";
  /** The page where a letter's question is answered. */
  public static final String ANSWER_PAGE = "/parent/mail-answer";
}
