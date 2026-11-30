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
  public static final String ADMIN_MAIL = "/api/admin/mail";
  public static final String ADMIN_MAILINGS = "/api/admin/mailings";
  public static final String ADMIN_ENGAGEMENT = "/api/admin/engagement";
  /** Resend's webhook: a letter to `hello@` was received (`email.received`, signed — Svix). */
  public static final String INBOUND = "/api/mail/inbound";
  /** The cabinet's page of the switches — where every letter's «unsubscribe» leads. */
  public static final String PAGE = "/parent/mail";
}
