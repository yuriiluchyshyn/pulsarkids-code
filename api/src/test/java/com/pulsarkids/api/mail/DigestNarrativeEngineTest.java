package com.pulsarkids.api.mail;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.DigestNarrativeEngine;
import com.pulsarkids.api.mail.core.DigestNarrativeEngine.Input;
import com.pulsarkids.api.mail.core.DigestNarrativeEngine.Played;
import com.pulsarkids.api.mail.core.DigestNarrativeEngine.Told;
import com.pulsarkids.api.mail.model.DigestSubject;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.Gender;
import com.pulsarkids.api.model.Lang;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** Which words a week is told with; the words themselves are the message files'. */
class DigestNarrativeEngineTest {
  private static final DigestNarrativeEngine.Words WORDS = new DigestNarrativeEngine.Words() {
    @Override
    public Lang lang() {
      return Lang.EN;
    }

    @Override
    public String say(MailText text, Object... holes) {
      return text.name() + Arrays.toString(holes);
    }

    @Override
    public String key(String key) {
      return key.substring("mail.digest.".length());
    }
  };
  private static final Digest.Week BUSY = new Digest.Week(40, 10, Map.of(DigestSubject.MATH, 2), 0, true);

  private static Told tell(Digest.Week week, List<Played> played, String... facts) {
    return DigestNarrativeEngine.tell(new Input("Ann", Gender.GIRL, week, played, List.of(facts), Map.of("math:sub", 7, "math:add", 3, "gone:game", 90)), WORDS);
  }

  @Test
  void theShareOfTasksDoneAtOnceChoosesTheSummary() {
    assertTrue(tell(BUSY, List.of(new Played("math:add", 85, 15, 0))).story().startsWith("DIGEST_STRONG[Ann, 1, 85]"));
    assertTrue(tell(BUSY, List.of(new Played("math:add", 84, 16, 0))).story().startsWith("DIGEST_STEADY[Ann, 1]"));
    assertTrue(tell(BUSY, List.of(new Played("math:add", 60, 40, 0))).story().startsWith("DIGEST_STEADY"));
    assertTrue(tell(BUSY, List.of(new Played("math:add", 59, 41, 0))).story().startsWith("DIGEST_BRAVE"));
    assertEquals("DIGEST_PLAYED[Ann, 1]", tell(BUSY, List.of()).story(), "nothing known of the tasks: no word of how they went");
  }

  @Test
  void aSmallWeekIsPraisedWithNoShare() {
    Digest.Week little = new Digest.Week(19, 1, Map.of(), 0, true);
    assertTrue(tell(little, List.of(new Played("math:add", 2, 8, 4))).story().startsWith("DIGEST_LITTLE[Ann, 1]"));
    assertTrue(tell(new Digest.Week(20, 1, Map.of(), 0, true), List.of(new Played("math:add", 10, 0, 0))).story().startsWith("DIGEST_STRONG"));
  }

  @Test
  void theThreeGamesPlayedMostAreNamedAndTheUnknownLeftOut() {
    String story = tell(BUSY, List.of(new Played("math:add", 5, 0, 0), new Played("math:sub", 20, 0, 0), new Played("logic:clock", 9, 0, 0), new Played("art:mixer", 4, 0, 0),
        new Played("no:game", 99, 0, 0))).story();
    assertTrue(story.contains("DIGEST_LEARNED[1, skill.math.sub, skill.logic.clock, skill.math.add]"), story);
  }

  @Test
  void whatIsHardIsNamedTheHardestFirstAndNeverMoreThanTwo() {
    Played once = new Played("math:mul", 10, 5, 0);
    assertTrue(tell(BUSY, List.of(once)).focus().startsWith("DIGEST_NEXT"), "single mistakes are no reason to repeat");
    assertTrue(tell(BUSY, List.of(new Played("math:mul", 72, 28, 3))).focus().startsWith("DIGEST_NEXT"), "a few of many neither");
    Told one = tell(BUSY, List.of(new Played("math:mul", 7, 3, 1), new Played("math:add", 30, 0, 0)));
    assertEquals("DIGEST_REVIEW[skill.math.mul]", one.focus());
    assertTrue(one.hard());
    Told many = tell(BUSY, List.of(new Played("math:mul", 5, 3, 1), new Played("math:div", 2, 6, 5), new Played("logic:clock", 4, 4, 2)));
    assertEquals("DIGEST_REVIEW_TWO[skill.math.div, skill.logic.clock]", many.focus());
    assertEquals("DIGEST_REVIEW[skill.math.mul]", tell(BUSY, List.of(new Played("math:mul", 1, 1, 1))).focus());
  }

  @Test
  void withNothingHardTheGameDoneBestComesNext() {
    Told told = tell(BUSY, List.of(new Played("math:add", 30, 2, 0), new Played("math:mul", 10, 0, 0)));
    assertEquals("DIGEST_NEXT[Addition]", told.focus());
    assertFalse(told.hard());
    assertEquals("DIGEST_NEXT[Subtraction]", tell(BUSY, List.of()).focus(), "nothing known: the path walked farthest");
  }

  @Test
  void factsAreToldAndTheTalkTakesOneTheStoryHasNot() {
    List<Played> played = List.of(new Played("geography:flags", 30, 0, 0));
    assertTrue(tell(BUSY, played, "a").story().endsWith("DIGEST_FACT[a]"));
    assertEquals("DIGEST_TALK_FACT[a]", tell(BUSY, played, "a").talk());
    assertTrue(tell(BUSY, played, "a", "b", "c").story().endsWith("DIGEST_FACTS[a, b]"));
    assertEquals("DIGEST_TALK_FACT[a]", tell(BUSY, played, "a", "b").talk());
    assertEquals("DIGEST_TALK_FACT[c]", tell(BUSY, played, "a", "b", "c").talk());
    assertEquals("talk.geography", tell(BUSY, played).talk());
    assertEquals("talk.math", tell(BUSY, List.of()).talk(), "no tasks known: the galaxy of the steps");
    assertEquals("DIGEST_TALK_QUIET[]", tell(new Digest.Week(5, 0, Map.of(), 0, true), List.of()).talk());
  }

  @Test
  void aQuietWeekAsksForOneShortGame() {
    Told told = tell(new Digest.Week(0, 0, Map.of(), 0, true), List.of());
    assertEquals("DIGEST_QUIET_CHILD[Ann]", told.story());
    assertEquals("DIGEST_QUIET_NEXT[Subtraction]", told.focus());
    assertEquals("DIGEST_TALK_QUIET[]", told.talk());
    assertFalse(told.hard());
  }

  @Test
  void aBoyIsToldOfAsABoy() {
    assertTrue(DigestNarrativeEngine.tell(new Input("Max", Gender.BOY, BUSY, List.of(), List.of(), Map.of()), WORDS).story().equals("DIGEST_PLAYED[Max, 0]"));
    assertEquals("DIGEST_NEXT[Addition]", DigestNarrativeEngine.tell(new Input("Max", Gender.BOY, BUSY, List.of(), List.of(), Map.of()), WORDS).focus());
  }
}
