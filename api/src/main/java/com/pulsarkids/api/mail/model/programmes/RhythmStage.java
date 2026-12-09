package com.pulsarkids.api.mail.model.programmes;

import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * Where a family on a paid plan is in PLAN_RHYTHM (docs/specs/features/plan-rhythm-programme.feature, rules in
 * `mail/core/Rhythm`): it picks the first line and the subject of the letter (`MailText.RHYTHM_*`), the game is the
 * template's. `QUIET_*` — nobody played for `quietDays`; `RARE` — few days with play; `REGULAR` — play two weeks in a
 * row; `RENEWAL` — the plan renews soon and the children played little.
 */
@Getter
@RequiredArgsConstructor
public enum RhythmStage implements Wire {
  QUIET_1(5),
  QUIET_2(12),
  QUIET_3(26),
  RARE(0),
  REGULAR(0),
  RENEWAL(0);

  /** How many wordings of the subject's start and the first line each stage has in `messages/mail-rhythm_<lang>.properties`. */
  public static final int VARIANTS = 3;
  private static final String SUBJECT = "mail.rhythm.subject.";
  private static final String HOOK = "mail.rhythm.hook.";
  private static final char DOT = '.';

  /** For a stage of the quiet: after how many days without play its letter goes. */
  private final int quietDays;

  /** The key of the subject's start, `variant` 1…`VARIANTS`. */
  public String subjectKey(int variant) {
    return SUBJECT + wire() + DOT + variant;
  }

  /** The key of the letter's first line, `variant` 1…`VARIANTS`. */
  public String hookKey(int variant) {
    return HOOK + wire() + DOT + variant;
  }

  public boolean quiet() {
    return quietDays > 0;
  }

  @Override
  public String wire() {
    return name().toLowerCase().replace('_', '-');
  }
}
