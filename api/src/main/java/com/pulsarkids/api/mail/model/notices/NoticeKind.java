package com.pulsarkids.api.mail.model.notices;

import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/** What changes, and how many days ahead the families must be told (the terms §8 and §12, the privacy policy §10). */
@Getter
@RequiredArgsConstructor
public enum NoticeKind implements Wire {
  TERMS(14, "terms", MailText.NOTICE_SUBJECT_TERMS, MailText.NOTICE_RIGHT_TERMS),
  PRICE(30, "terms", MailText.NOTICE_SUBJECT_PRICE, MailText.NOTICE_RIGHT_PRICE),
  PRIVACY(1, "privacy", MailText.NOTICE_SUBJECT_PRIVACY, MailText.NOTICE_RIGHT_PRIVACY);

  private final int daysAhead;
  /** The page of the site the letter leads to. */
  private final String doc;
  private final MailText subject;
  private final MailText right;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
