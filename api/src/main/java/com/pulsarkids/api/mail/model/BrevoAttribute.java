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
  /** uk, en, pl. */
  LANG(Brevo.AttributeType.TEXT),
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
  PLAYED(Brevo.AttributeType.BOOLEAN);

  private final Brevo.AttributeType type;
}
