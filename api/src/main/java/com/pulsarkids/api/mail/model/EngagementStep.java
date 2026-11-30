package com.pulsarkids.api.mail.model;

import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/** The four letters of the engagement programme, in their order; `gapDays` — after the letter before it. */
@Getter
@RequiredArgsConstructor
public enum EngagementStep implements Wire {
  DAY_0(MailKind.ENGAGEMENT_0, 0),
  DAY_1(MailKind.ENGAGEMENT_1, 1),
  DAY_3(MailKind.ENGAGEMENT_3, 2),
  DAY_7(MailKind.ENGAGEMENT_7, 4);

  private final MailKind kind;
  private final int gapDays;

  @Override
  public String wire() {
    return name().toLowerCase();
  }

  /** The step a kind of letter is, or null. */
  public static EngagementStep of(String kind) {
    for (EngagementStep step : values()) if (step.kind.wire().equals(kind)) return step;
    return null;
  }
}
