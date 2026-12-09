package com.pulsarkids.api.mail.timeline;

import java.util.List;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Every source of an account's timeline of letters, in the order they run: the history first (the planners read what
 * went). A new letter or scenario of letters is added here — its planner, or `EventLetters` for one that follows an
 * event; the test `MailTimelineSourcesTest` fails while a family scenario has no source.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class MailTimelineSources {
  public static final List<MailTimelineSource> ALL = List.of(
      new BrevoHistory(),
      new InfoProgrammeLetters(),
      new DiscoverProgrammeLetters(),
      new RhythmProgrammeLetters(),
      new EngagementLetters(),
      new WeeklyReport(),
      new InactiveWarning(),
      new EventLetters());
}
