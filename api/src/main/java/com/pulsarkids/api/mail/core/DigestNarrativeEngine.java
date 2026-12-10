package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.core.content.GameIndex;
import com.pulsarkids.api.core.content.TalkBook;
import com.pulsarkids.api.mail.model.digest.DigestSubject;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.Gender;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * A child's week told in words for the weekly letter: how the tasks went, what was trained and which facts were told,
 * what is worth repeating (or what comes next), and something to talk about at dinner. Always the same words for the
 * same week, no model behind it. Only what is known is said: skills are named by game, facts are those really told.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class DigestNarrativeEngine {
  /** Shares of tasks done without a mistake, in per cent. */
  static final int STRONG = 85;
  static final int STEADY = 60;
  /** Up to this many tasks the week is a small one: one or two goes of a game. */
  static final int LITTLE = 20;
  /** A game is worth repeating from this many mistakes, a repeated one among them, when this share of its tasks had any. */
  static final int HARD_MISTAKES = 2;
  static final int HARD_SHARE = 30;
  static final int MOST_SKILLS = 3;
  static final int MOST_HARD = 2;
  static final int MOST_FACTS = 2;
  private static final int WHOLE = 100;
  private static final String SPACE = " ";
  private static final String PARAGRAPH = "\n\n";
  private static final String COMMA = ", ";
  private static final String SEPARATOR = ":";
  private static final String FIRST_GAME = "math:add";

  /** The words of a language: a text of the letters, and a text by its key. */
  public interface Words {
    Lang lang();

    String say(MailText text, Object... holes);

    /** A text by its key; holes, when given, fill it (the child's gender as 0 — a boy, 1 — a girl). */
    String key(String key, Object... holes);

    /** One set of a game's words for parents at a level (`core/content/TalkBook`); `pick` chooses the set. */
    Optional<TalkBook.Said> talk(String game, int level, String name, int gender, int pick);
  }

  /** How the tasks of one game went in the week. */
  public record Played(String game, int atOnce, int first, int repeat) {
    int tasks() {
      return atOnce + first;
    }

    int mistakes() {
      return first + repeat;
    }

    boolean hard() {
      return repeat > 0 && mistakes() >= HARD_MISTAKES && first * WHOLE >= HARD_SHARE * tasks();
    }
  }

  /**
   * A child's week: `facts` are the texts told, the newest first; `paths` the level of every game; `moved` the levels
   * climbed in the week by game; `seed` chooses which of a block's sets the letter tells (the same all the week).
   */
  public record Input(String name, Gender gender, Digest.Week week, List<Played> played, List<String> facts, Map<String, Integer> paths, Map<String, Integer> moved, long seed) {}

  /** What the letter says of a child; `hard` — something is named to repeat. */
  public record Told(String story, String focus, boolean hard, String talk) {}

  /** The key of a game's skill in the message files: what was trained, in the form «to repeat …». */
  public static String skillKey(String game) {
    return "mail.digest.skill." + game.replace(SEPARATOR, ".");
  }

  /** The key of a galaxy's question for dinner. */
  public static String talkKey(DigestSubject subject) {
    return "mail.digest.talk." + subject.wire();
  }

  public static Told tell(Input child, Words words) {
    if (child.week().quiet()) {
      return new Told(words.say(MailText.DIGEST_QUIET_CHILD, child.name()), words.say(MailText.DIGEST_QUIET_NEXT, GameIndex.title(favourite(child), words.lang())), false,
          words.say(MailText.DIGEST_TALK_QUIET));
    }
    List<Played> played = child.played().stream().filter((one) -> GameIndex.has(one.game()) && one.tasks() > 0)
        .sorted(Comparator.comparingInt(Played::tasks).reversed().thenComparing(Played::game)).toList();
    List<Played> hard = played.stream().filter(Played::hard)
        .sorted(Comparator.comparingInt(Played::mistakes).reversed().thenComparing(Played::game)).limit(MOST_HARD).toList();
    List<String> story = new ArrayList<>();
    story.add(summary(child, played, words));
    if (!child.week().steps().isEmpty()) story.add(words.say(MailText.DIGEST_CLIMBED, gender(child), climbed(child.week(), words)));
    if (!played.isEmpty()) {
      String skills = String.join(COMMA, played.stream().limit(MOST_SKILLS).map((one) -> words.key(skillKey(one.game()))).toList());
      story.add(words.say(MailText.DIGEST_LEARNED, gender(child), skills));
    }
    Optional<TalkBook.Said> said = said(child, played, words);
    said.ifPresent((set) -> story.add(set.learned()));
    List<String> facts = child.facts().stream().limit(MOST_FACTS).toList();
    if (facts.size() == 1) story.add(words.say(MailText.DIGEST_FACT, facts.get(0)));
    if (facts.size() > 1) story.add(words.say(MailText.DIGEST_FACTS, facts.get(0), facts.get(1)));
    List<String> talk = new ArrayList<>();
    if (!child.facts().isEmpty() || said.isEmpty()) talk.add(talk(child, played, words));
    said.ifPresent((set) -> talk.addAll(set.questions()));
    return new Told(String.join(SPACE, story), focus(child, played, hard, words), !hard.isEmpty(), String.join(PARAGRAPH, talk));
  }

  /** The game of the week: the one with most tasks, else the one climbed most, else the one walked farthest. */
  static String gameOfWeek(Input child, List<Played> played) {
    if (!played.isEmpty()) return played.get(0).game();
    return child.moved().entrySet().stream().filter((m) -> GameIndex.has(m.getKey()) && m.getValue() > 0)
        .max(Map.Entry.<String, Integer>comparingByValue().thenComparing(Map.Entry.comparingByKey(Comparator.reverseOrder()))).map(Map.Entry::getKey).orElseGet(() -> favourite(child));
  }

  /** One set of the game of the week's words for parents, for the block the child is in. */
  private static Optional<TalkBook.Said> said(Input child, List<Played> played, Words words) {
    String game = gameOfWeek(child, played);
    return words.talk(game, child.paths().getOrDefault(game, 1), child.name(), gender(child), (int) Math.floorMod(child.seed(), (long) Integer.MAX_VALUE));
  }

  private static int gender(Input child) {
    return child.gender() == Gender.BOY ? 0 : 1;
  }

  private static String summary(Input child, List<Played> played, Words words) {
    int tasks = played.stream().mapToInt(Played::tasks).sum();
    if (tasks == 0) {
      int done = child.week().tasks();
      return done > 0 ? words.say(MailText.DIGEST_PLAYED_COUNT, child.name(), gender(child), done) : words.say(MailText.DIGEST_PLAYED, child.name(), gender(child));
    }
    if (Math.max(tasks, child.week().tasks()) < LITTLE) return words.say(MailText.DIGEST_LITTLE, child.name(), gender(child));
    int rate = played.stream().mapToInt(Played::atOnce).sum() * WHOLE / tasks;
    if (rate >= STRONG) return words.say(MailText.DIGEST_STRONG, child.name(), gender(child), rate);
    return words.say(rate >= STEADY ? MailText.DIGEST_STEADY : MailText.DIGEST_BRAVE, child.name(), gender(child));
  }

  /** The galaxies the child climbed in, the farthest first: «🔢 Maths (+3), 🧩 Logic (+1)». */
  private static String climbed(Digest.Week week, Words words) {
    return String.join(COMMA, week.steps().entrySet().stream().map((s) -> words.say(MailText.DIGEST_CLIMBED_ONE, words.key(s.getKey().textKey()), s.getValue())).toList());
  }

  private static String focus(Input child, List<Played> played, List<Played> hard, Words words) {
    if (hard.size() > 1) return words.say(MailText.DIGEST_REVIEW_TWO, words.key(skillKey(hard.get(0).game())), words.key(skillKey(hard.get(1).game())));
    if (hard.size() == 1) return words.say(MailText.DIGEST_REVIEW, words.key(skillKey(hard.get(0).game())));
    String next = played.stream().max(Comparator.comparingInt(Played::atOnce).thenComparing(Played::game, Comparator.reverseOrder())).map(Played::game).orElseGet(() -> favourite(child));
    return words.say(MailText.DIGEST_NEXT, GameIndex.title(next, words.lang()));
  }

  /** The game the child has come farthest in. */
  private static String favourite(Input child) {
    return child.paths().entrySet().stream().filter((path) -> GameIndex.has(path.getKey()))
        .max(Map.Entry.<String, Integer>comparingByValue().thenComparing(Map.Entry.comparingByKey(Comparator.reverseOrder()))).map(Map.Entry::getKey).orElse(FIRST_GAME);
  }

  /** A fact the story has not told already, if there is one; else the week's first; else a question of the galaxy played most. */
  private static String talk(Input child, List<Played> played, Words words) {
    List<String> facts = child.facts();
    if (!facts.isEmpty()) return words.say(MailText.DIGEST_TALK_FACT, facts.get(facts.size() > MOST_FACTS ? MOST_FACTS : 0));
    DigestSubject subject = played.stream().findFirst().map((one) -> Wire.of(DigestSubject.class, one.game().substring(0, one.game().indexOf(SEPARATOR))))
        .orElseGet(() -> child.week().steps().keySet().stream().findFirst().orElse(null));
    return subject == null ? words.say(MailText.DIGEST_TALK_QUIET) : words.key(talkKey(subject), gender(child));
  }
}
