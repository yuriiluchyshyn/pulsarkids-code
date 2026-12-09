package com.pulsarkids.api.mail.model.engagement;

import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * Where a family is in the engagement letters: the contact attribute `ENGAGEMENT_LETTER_STATUS` in Brevo, the only place
 * it is kept. The `_SENT` ones and `DAY_7_CODE_NEEDED` are written by Brevo's automations (scripts/brevo-workflow.mjs),
 * the rest by the server (`EngagementService.forBrevo`). `next` — the letter whose list the family is put into when it
 * is in none (the programme switched on again, a plan given up); null — the series is over.
 */
@Getter
@RequiredArgsConstructor
public enum EngagementStatus implements Wire {
  DAY_0_SENT(EngagementStep.DAY_1),
  DAY_1_SENT(EngagementStep.DAY_3),
  DAY_3_SENT(EngagementStep.DAY_7),
  /** The day-3 automation has waited until a day before the letter of day 7: the server makes the personal codes now. */
  DAY_7_CODE_NEEDED(EngagementStep.DAY_7),
  /** The codes are written on the contact and the contact is in the list of day 7. */
  DAY_7_WAITING(EngagementStep.DAY_7),
  /** The codes could not be made (Stripe): no letter goes; tried again on the next passes of `BrevoSync`. */
  DAY_7_NO_CODE(EngagementStep.DAY_7),
  /**
   * The codes could not be made after every retry: the letter is given up, a failed row stands in the journal («Пошта»).
   * Nothing more is tried until someone puts `day_7_code_needed` back into the contact in Brevo.
   */
  DAY_7_CODE_FAILED(EngagementStep.DAY_7),
  DAY_7_SENT(EngagementStep.DAY_14),
  DAY_14_WAITING(EngagementStep.DAY_14),
  DAY_14_NO_CODE(EngagementStep.DAY_14),
  DAY_14_CODE_FAILED(EngagementStep.DAY_14),
  DAY_14_SENT(null);

  private final EngagementStep next;

  /** Waiting for its codes, written by the server when the letter `step` is to come. */
  public static EngagementStatus waiting(EngagementStep step) {
    return step == EngagementStep.DAY_14 ? DAY_14_WAITING : DAY_7_WAITING;
  }

  /** The letter `step` has gone. */
  public static EngagementStatus sent(EngagementStep step) {
    return switch (step) {
      case DAY_0 -> DAY_0_SENT;
      case DAY_1 -> DAY_1_SENT;
      case DAY_3 -> DAY_3_SENT;
      case DAY_7 -> DAY_7_SENT;
      case DAY_14 -> DAY_14_SENT;
    };
  }

  /** No codes for the letter `step`. */
  public static EngagementStatus noCode(EngagementStep step) {
    return step == EngagementStep.DAY_14 ? DAY_14_NO_CODE : DAY_7_NO_CODE;
  }

  /** Given up on the letter `step`: no codes after every retry. */
  public static EngagementStatus failed(EngagementStep step) {
    return step == EngagementStep.DAY_14 ? DAY_14_CODE_FAILED : DAY_7_CODE_FAILED;
  }

  /** The codes were given up on: the server leaves the family alone. */
  public boolean gaveUp() {
    return this == DAY_7_CODE_FAILED || this == DAY_14_CODE_FAILED;
  }

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
