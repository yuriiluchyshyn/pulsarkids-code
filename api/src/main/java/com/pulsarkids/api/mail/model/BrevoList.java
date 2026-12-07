package com.pulsarkids.api.mail.model;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * The lists of Brevo a family's contact is in (`mail/service/BrevoSync`), in the folder `BrevoList.FOLDER`: every
 * family, and one list per switch of the parents' letters — an automation that sends advice reads «Поради й пропозиції».
 */
@Getter
@RequiredArgsConstructor
public enum BrevoList {
  /** Every account: the letters of the service (the demo, deletion, a change of the terms) go to all. */
  FAMILIES("Усі родини"),
  /** `offer_emails`: advice and offers, the engagement letters. */
  OFFERS("Поради й пропозиції"),
  /** `marketing_emails`: news. */
  NEWS("Новини"),
  /** `digest_emails`: the weekly report. */
  DIGEST("Звіт про дитину");

  public static final String FOLDER = "Pulsar Kids";

  private final String title;
}
