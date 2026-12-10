package com.pulsarkids.api.mail.timeline;

import com.pulsarkids.api.mail.timeline.brevo.BrevoHistory;
import com.pulsarkids.api.mail.timeline.source.DiscoverProgrammeLetters;
import com.pulsarkids.api.mail.timeline.source.EngagementLetters;
import com.pulsarkids.api.mail.timeline.source.EventLetters;
import com.pulsarkids.api.mail.timeline.source.InactiveWarning;
import com.pulsarkids.api.mail.timeline.source.InfoProgrammeLetters;
import com.pulsarkids.api.mail.timeline.source.RhythmProgrammeLetters;
import com.pulsarkids.api.mail.timeline.source.WeeklyReport;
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
