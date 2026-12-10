package com.pulsarkids.api.mail;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.pulsarkids.api.core.content.TalkBook;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.DigestNarrativeEngine;
import com.pulsarkids.api.mail.core.DigestNarrativeEngine.Input;
import com.pulsarkids.api.mail.core.DigestNarrativeEngine.Played;
import com.pulsarkids.api.mail.core.DigestNarrativeEngine.Told;
import com.pulsarkids.api.mail.model.digest.DigestSubject;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.Gender;
import com.pulsarkids.api.model.Lang;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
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
    public String key(String key, Object... holes) {
      return key.substring("mail.digest.".length()) + (holes.length == 0 ? "" : Arrays.toString(holes));
    }

    @Override
    public Optional<TalkBook.Said> talk(String game, int level, String name, int gender, int pick) {
      return Optional.empty();
    }
  };
  /** Words with a game's sets for parents: they tell which game, level, child and set were asked for. */
  private static final DigestNarrativeEngine.Words TALKING = new DigestNarrativeEngine.Words() {
    @Override
    public Lang lang() {
      return Lang.EN;
    }

    @Override
    public String say(MailText text, Object... holes) {
      return WORDS.say(text, holes);
    }

    @Override
    public String key(String key, Object... holes) {
      return WORDS.key(key, holes);
    }

    @Override
    public Optional<TalkBook.Said> talk(String game, int level, String name, int gender, int pick) {
      String of = game + "@" + level + "/" + name + gender + "#" + pick;
      return Optional.of(new TalkBook.Said("learned " + of, "ask", "ask2", "together", "topic"));
    }
  };
  private static final Digest.Week BUSY = new Digest.Week(40, 10, Map.of(DigestSubject.MATH, 2), 0, true);

  private static Told tell(Digest.Week week, List<Played> played, String... facts) {
    return DigestNarrativeEngine.tell(new Input("Ann", Gender.GIRL, week, played, List.of(facts), Map.of("math:sub", 7, "math:add", 3, "gone:game", 90), Map.of(), 0), WORDS);
  }

  @Test
  void theShareOfTasksDoneAtOnceChoosesTheSummary() {
    assertTrue(tell(BUSY, List.of(new Played("math:add", 85, 15, 0))).story().startsWith("DIGEST_STRONG[Ann, 1, 85]"));
    assertTrue(tell(BUSY, List.of(new Played("math:add", 84, 16, 0))).story().startsWith("DIGEST_STEADY[Ann, 1]"));
    assertTrue(tell(BUSY, List.of(new Played("math:add", 60, 40, 0))).story().startsWith("DIGEST_STEADY"));
    assertTrue(tell(BUSY, List.of(new Played("math:add", 59, 41, 0))).story().startsWith("DIGEST_BRAVE"));
    assertEquals("DIGEST_PLAYED_COUNT[Ann, 1, 40] DIGEST_CLIMBED[1, DIGEST_CLIMBED_ONE[subject.math, 2]]", tell(BUSY, List.of()).story(),
        "nothing known of how the tasks went: how many and where the path went");
    assertEquals("DIGEST_PLAYED[Ann, 1]", tell(new Digest.Week(0, 0, Map.of(), 1, true), List.of()).story());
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
    assertEquals("talk.geography[1]", tell(BUSY, played).talk(), "the question asks the child as a girl or a boy");
    assertEquals("talk.math[1]", tell(BUSY, List.of()).talk(), "no tasks known: the galaxy of the steps");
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
    Told max = DigestNarrativeEngine.tell(new Input("Max", Gender.BOY, BUSY, List.of(), List.of(), Map.of(), Map.of(), 0), WORDS);
    assertTrue(max.story().startsWith("DIGEST_PLAYED_COUNT[Max, 0, 40] DIGEST_CLIMBED[0,"), max.story());
    assertEquals("talk.math[0]", max.talk());
    assertEquals("DIGEST_NEXT[Addition]", DigestNarrativeEngine.tell(new Input("Max", Gender.BOY, BUSY, List.of(), List.of(), Map.of(), Map.of(), 0), WORDS).focus());
  }

  @Test
  void theGameOfTheWeekTellsOneOfItsSetsForTheChildsBlock() {
    Map<String, Integer> paths = Map.of("math:add", 3, "geography:flags", 12, "math:sub", 40);
    Input climbed = new Input("Ann", Gender.GIRL, BUSY, List.of(), List.of(), paths, Map.of("math:add", 1, "geography:flags", 4), 7);
    Told told = DigestNarrativeEngine.tell(climbed, TALKING);
    assertTrue(told.story().endsWith("learned geography:flags@12/Ann1#7"), "nothing known of the tasks: the game climbed most");
    assertEquals("ask\n\nask2\n\ntogether\n\ntopic", told.talk(), "no fact told: the set's four sentences alone");
    Input played = new Input("Max", Gender.BOY, BUSY, List.of(new Played("math:add", 30, 0, 0)), List.of("a"), paths, Map.of("geography:flags", 4), 7);
    Told withFact = DigestNarrativeEngine.tell(played, TALKING);
    assertTrue(withFact.story().contains("learned math:add@3/Max0#7"), "the game played most comes first");
    assertEquals("DIGEST_TALK_FACT[a]\n\nask\n\nask2\n\ntogether\n\ntopic", withFact.talk(), "a fact told is asked about first");
    Input nothing = new Input("Ann", Gender.GIRL, BUSY, List.of(), List.of(), paths, Map.of(), 7);
    assertTrue(DigestNarrativeEngine.tell(nothing, TALKING).story().contains("learned math:sub@40"), "nothing climbed: the path walked farthest");
  }
}
