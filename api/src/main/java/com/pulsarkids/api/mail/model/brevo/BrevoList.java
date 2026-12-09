package com.pulsarkids.api.mail.model.brevo;

import com.pulsarkids.api.mail.model.engagement.EngagementStep;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * The lists of Brevo a family's contact is in, in the folder `BrevoList.FOLDER`: every family, one list per kind of
 * letters a family may want (`MailSwitch`: being in the list IS the subscription — `mail/service/subscriptions/MailSwitches`), and
 * the engagement programme's, one per automation of a single letter (`MailTemplate.getList`), and the worksheets' addresses.
 */
@Getter
@RequiredArgsConstructor
public enum BrevoList {
  /** Every account: the letters of the service (the demo, deletion, a change of the terms) go to all. */
  FAMILIES("Усі родини"),
  /** Advice and offers, the engagement letters (`MailSwitch.OFFERS`). */
  OFFERS("Поради й пропозиції"),
  /** News (`MailSwitch.NEWS`). */
  NEWS("Новини"),
  /** The weekly report (`MailSwitch.DIGEST`). */
  DIGEST("Звіт про дитину"),
  /** The letters about closed games a child keeps touching (`MailSwitch.LOCKED_GAMES`). */
  LOCKED_GAMES("Закриті ігри"),
  /**
   * The engagement letters, one list per letter (`EngagementService.forBrevo`): joining it starts Brevo's automation of
   * the same name, which waits, sends the letter and puts the contact into the next one (scripts/brevo-workflow.mjs).
   */
  ENGAGEMENT_0("Залучення · день 0"),
  ENGAGEMENT_1("Залучення · день 1"),
  ENGAGEMENT_3("Залучення · день 3"),
  ENGAGEMENT_7("Залучення · день 7"),
  ENGAGEMENT_14("Залучення · день 14"),
  /** Brevo's automation «Лист демо» sends the demo's letter as the contact joins (`MailTemplate.DEMO_STARTED`), then takes it out. */
  DEMO_LETTER("Лист демо"),
  /** Brevo's automation «Звіт тижня» sends the weekly report as the contact joins (`MailTemplate.DIGEST`), then takes it out. */
  WEEK("Звіт тижня"),
  /** Brevo's automation «Новий план» greets a plan bought or changed (`MailTemplate.PLAN_WELCOME`), then takes the contact out. */
  NEW_PLAN("Новий план"),
  /** The addresses left on the site to print the worksheets (`BrevoSync.sheetLead`); they join `NEWS` too unless the visitor said no. */
  SHEETS("Аркуші");

  public static final String FOLDER = "Pulsar Kids";

  /** The list of an engagement letter. */
  public static BrevoList of(EngagementStep step) {
    return switch (step) {
      case DAY_0 -> ENGAGEMENT_0;
      case DAY_1 -> ENGAGEMENT_1;
      case DAY_3 -> ENGAGEMENT_3;
      case DAY_7 -> ENGAGEMENT_7;
      case DAY_14 -> ENGAGEMENT_14;
    };
  }

  private final String title;
}
