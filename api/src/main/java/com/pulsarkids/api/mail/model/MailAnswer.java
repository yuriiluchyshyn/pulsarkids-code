package com.pulsarkids.api.mail.model;

import com.pulsarkids.api.mail.model.engagement.EngagementStep;
import com.pulsarkids.api.model.Wire;
import java.util.Arrays;
import java.util.List;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/** What a family may answer to the question of an engagement letter. */
@Getter
@RequiredArgsConstructor
public enum MailAnswer implements Wire {
  NO_TIME(EngagementStep.DAY_3),
  NO_SIGN_IN(EngagementStep.DAY_3),
  NO_GAME(EngagementStep.DAY_3),
  NOT_NOW(EngagementStep.DAY_3),
  OTHER(EngagementStep.DAY_3),
  FREE_ENOUGH(EngagementStep.DAY_14),
  TOO_EXPENSIVE(EngagementStep.DAY_14),
  STILL_LOOKING(EngagementStep.DAY_14),
  MISSING(EngagementStep.DAY_14);

  private final EngagementStep letter;

  @Override
  public String wire() {
    return name().toLowerCase();
  }

  public static List<MailAnswer> of(EngagementStep letter) {
    return Arrays.stream(values()).filter((answer) -> answer.letter == letter).toList();
  }

  /** The letters that ask. */
  public static List<EngagementStep> letters() {
    return Arrays.stream(values()).map(MailAnswer::getLetter).distinct().toList();
  }
}
