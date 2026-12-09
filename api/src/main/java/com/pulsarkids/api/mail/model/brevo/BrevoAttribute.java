package com.pulsarkids.api.mail.model.brevo;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.brevo.Brevo;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * What a family's contact in Brevo carries (`mail/service/brevo/BrevoSync`): the facts its templates and automations read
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
  ENGAGEMENT_CODE_TRIES(Brevo.AttributeType.FLOAT),
  /** On how many days its children played, as the information programmes counted them (`ProgrammeLetters`). */
  PLAY_DAYS(Brevo.AttributeType.FLOAT),
  /** The last of those days, yyyy-MM-dd where the family is. */
  PLAY_LAST_DAY(Brevo.AttributeType.TEXT),
  /** The topics of `InfoProgramme.START` the family got, comma-separated. */
  START_PROGRAM_SENT(Brevo.AttributeType.TEXT),
  /** When its last letter went (an instant, ISO-8601). */
  START_PROGRAM_AT(Brevo.AttributeType.TEXT),
  /** The topics of `InfoProgramme.RETURN` the family got, comma-separated. */
  RETURN_PROGRAM_SENT(Brevo.AttributeType.TEXT),
  /** When its last letter went (an instant, ISO-8601). */
  RETURN_PROGRAM_AT(Brevo.AttributeType.TEXT),
  /** The topics of DISCOVER the family got, comma-separated (`mail/core/Discover`). */
  DISCOVER_SENT(Brevo.AttributeType.TEXT),
  /** When the last letter of DISCOVER went (ISO-8601). */
  DISCOVER_AT(Brevo.AttributeType.TEXT),
  /** The days any child played in the last `Rhythm.KEPT_DAYS`, yyyy-MM-dd comma-separated (`mail/core/Rhythm`). */
  PLAY_DAY_LIST(Brevo.AttributeType.TEXT),
  /** The games PLAN_RHYTHM told about and when: `math-shop=2026-12-09,…`. */
  PLAN_RHYTHM_SENT(Brevo.AttributeType.TEXT),
  /** When the last letter of each stage of PLAN_RHYTHM went: `quiet-1=<ISO-8601>,…`. */
  PLAN_RHYTHM_STAGES(Brevo.AttributeType.TEXT),
  /** When the family last switched its mailings on or off (an instant, ISO-8601) — a mark on the admin's timeline of letters. */
  SUBSCRIPTIONS_CHANGED_AT(Brevo.AttributeType.TEXT),
  /** What that change was: `news:off, digest:on`. */
  SUBSCRIPTIONS_CHANGE(Brevo.AttributeType.TEXT);

  private final Brevo.AttributeType type;

  /** This attribute's text in a contact's attributes as Brevo answers them, or null when it is missing or blank. */
  public String in(JsonNode attributes) {
    JsonNode value = attributes.get(name());
    return value == null || value.isNull() || value.asText().isBlank() ? null : value.asText();
  }
}
