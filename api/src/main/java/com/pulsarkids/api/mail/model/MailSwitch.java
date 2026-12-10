package com.pulsarkids.api.mail.model;

import com.pulsarkids.api.mail.model.brevo.BrevoList;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * A kind of letters a family may want or not — the cabinet's «Розсилка». Its only truth is a list of Brevo
 * (`mail/service/subscriptions/MailSwitches`).
 */
@Getter
@RequiredArgsConstructor
public enum MailSwitch {
  DIGEST(BrevoList.DIGEST),
  NEWS(BrevoList.NEWS),
  OFFERS(BrevoList.OFFERS),
  LOCKED_GAMES(BrevoList.LOCKED_GAMES);

  private final BrevoList list;

  /** Brevo's blocklist («unsubscribed from all» in a letter of Brevo) stops these; the report and closed games are the service's. */
  public boolean campaign() {
    return this == NEWS || this == OFFERS;
  }

  /** The switch a letter answers to, or null — none stops it. */
  public static MailSwitch of(MailKind kind) {
    if (kind == null) return null;
    return switch (kind) {
      case DIGEST -> DIGEST;
      case MARKETING -> NEWS;
      case OFFERS, ENGAGEMENT_0, ENGAGEMENT_1, ENGAGEMENT_3, ENGAGEMENT_7, ENGAGEMENT_14, START_PROGRAM, RETURN_PROGRAM, DISCOVER, PLAN_RHYTHM, NO_CHILD_REMINDER, CHILD_NO_FIRST_GAME -> OFFERS;
      case LOCKED_GAMES -> LOCKED_GAMES;
      default -> null;
    };
  }
}
