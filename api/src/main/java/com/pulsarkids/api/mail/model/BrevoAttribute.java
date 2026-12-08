package com.pulsarkids.api.mail.model;

import com.pulsarkids.api.core.Brevo;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * What a family's contact in Brevo carries (`mail/service/BrevoSync`): the facts its templates and automations read
 * (`{{ contact.LANG }}`). Brevo keeps the names in upper case; a missing one is made on the first pass.
 */
@Getter
@RequiredArgsConstructor
public enum BrevoAttribute {
  /** uk, en, pl — the cabinet's language as the parents chose it; empty when they did not. */
  LANG(Brevo.AttributeType.TEXT),
  /** uk, en, pl — the language of the letters (the cabinet's, else the country's, else English): the templates choose by it. */
  MAIL_LANG(Brevo.AttributeType.TEXT),
  /** The country of the sign-up, two letters (GeoIp). */
  COUNTRY(Brevo.AttributeType.TEXT),
  /** `demo` — the address is not proved yet; `confirmed`. */
  ACCOUNT(Brevo.AttributeType.TEXT),
  /** free, basic, family, max — absent while paying is off or Stripe is out of reach. */
  PLAN(Brevo.AttributeType.TEXT),
  CREATED_AT(Brevo.AttributeType.DATE),
  CONFIRMED_AT(Brevo.AttributeType.DATE),
  /** The last day of the demo's every-game week. */
  DEMO_UNTIL(Brevo.AttributeType.DATE),
  /** The demo letter's button: into the parents' area without signing in, while the demo is not confirmed; empty after. */
  DEMO_URL(Brevo.AttributeType.TEXT),
  /** Its children finished at least one task. */
  PLAYED(Brevo.AttributeType.BOOLEAN),
  /** Where the family is in the engagement letters (`EngagementStatus`: day_3_sent, day_7_no_code…); empty — not begun. */
  ENGAGEMENT_LETTER_STATUS(Brevo.AttributeType.TEXT),
  /** How many times in a row the personal codes of the coming letter could not be made (`EngagementService.CODE_RETRIES`); 0 — made. */
  ENGAGEMENT_CODE_TRIES(Brevo.AttributeType.FLOAT);

  private final Brevo.AttributeType type;
}
