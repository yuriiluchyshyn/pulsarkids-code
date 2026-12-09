package com.pulsarkids.api.core.content;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.pulsarkids.api.model.Lang;
import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.Test;

/** The words for parents written by `npm run talk`: every game has them, filled for the child and the block. */
class TalkBookTest {
  @Test
  void everyGameWithAPathHasWordsInEveryLanguage() {
    for (String game : GameIndex.ids()) {
      if (game.startsWith("observation:")) continue;
      for (Lang lang : Lang.values()) assertTrue(TalkBook.has(game, lang), game + " " + lang);
    }
  }

  @Test
  void aSetIsFilledWithTheChildTheBlockAndItsTasks() {
    TalkBook.Said boy = TalkBook.say("geography:flags", Lang.UK, 7, "Демян", 0, 0).orElseThrow();
    assertTrue(boy.learned().contains("6–10"), boy.learned());
    assertTrue(boy.learned().contains("Демян знайомився"), boy.learned());
    assertTrue(boy.learned().contains("«Знайди прапор"), "a real task of the block: " + boy.learned());
    String asked = TalkBook.say("math:add", Lang.UK, 23, "Ліза", 1, 2).orElseThrow().ask();
    assertTrue(asked.matches("Запитайте: «Розкажи, як ти розв’язуєш такий приклад: „Скільки буде [^“]+“»"), "a task inside a question takes the inner quotes: " + asked);
    TalkBook.Said girl = TalkBook.say("geography:flags", Lang.UK, 7, "Ліза", 1, 0).orElseThrow();
    assertTrue(girl.learned().contains("Ліза знайомилася"), girl.learned());
    assertTrue(TalkBook.say("geography:flags", Lang.UK, 7, "Демян", 0, 1).orElseThrow().ask2().contains("ти хотів би поїхати"));
    assertTrue(TalkBook.say("geography:flags", Lang.UK, 7, "Ліза", 1, 1).orElseThrow().ask2().contains("ти хотіла б поїхати"));
  }

  @Test
  void theBlocksTellDifferentTasksAndAPickWrapsRound() {
    String first = TalkBook.say("geography:flags", Lang.EN, 1, "Ann", 1, 0).orElseThrow().learned();
    String later = TalkBook.say("geography:flags", Lang.EN, 41, "Ann", 1, 0).orElseThrow().learned();
    assertFalse(first.equals(later));
    assertEquals(TalkBook.say("math:add", Lang.PL, 12, "Ola", 1, 1), TalkBook.say("math:add", Lang.PL, 12, "Ola", 1, 6));
    Set<String> sets = new HashSet<>();
    for (int pick = 0; pick < 5; pick++) sets.add(TalkBook.say("math:add", Lang.PL, 12, "Ola", 1, pick).orElseThrow().learned());
    assertEquals(5, sets.size(), "five different sets in a block");
  }

  @Test
  void aLevelPastThePathAndAGameWithNoPathStillTalk() {
    assertTrue(TalkBook.say("logic:patterns", Lang.UK, 999, "Макс", 0, 0).isPresent());
    assertTrue(TalkBook.say("ecology:recycling", Lang.EN, 1, "Max", 0, 3).isPresent());
    assertTrue(TalkBook.say("no:game", Lang.EN, 1, "Max", 0, 0).isEmpty());
  }

  @Test
  void noSentenceKeepsAMarkOrAQuoteOfTheFormat() {
    for (String game : GameIndex.ids()) {
      for (Lang lang : Lang.values()) {
        for (int pick = 0; pick < 5; pick++) {
          TalkBook.say(game, lang, 3, "N'ame", 1, pick).ifPresent((said) -> {
            for (String text : java.util.List.of(said.learned(), said.ask(), said.ask2(), said.together(), said.topic())) {
              assertFalse(text.matches(".*[{}\\[\\]].*") || text.isBlank(), game + " " + lang + ": " + text);
            }
          });
        }
      }
    }
  }
}
