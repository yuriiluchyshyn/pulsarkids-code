package com.pulsarkids.api.core.speech;

import com.pulsarkids.api.model.speech.ReadingStage;
import com.pulsarkids.api.model.speech.ReadingStatus;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * How well a child read a text aloud, from what the speech service heard (Game Spec & Speech Architecture v1.0 §4).
 * Pure — no network, tested on its own (`ReadingTest`).
 *
 * <ul>
 *   <li>A letter, a sound, a syllable: one of the heard versions must be the text itself or one of its accepted
 *       spoken forms (`М` may be heard as «ем» or «м»).</li>
 *   <li>A word: exact, or — from five letters — one vowel heard as another. Otherwise the syllables are compared where they stand,
 *       and those heard otherwise are marked, with what was heard in their place.</li>
 *   <li>A sentence: word by word, in order; a word missing or heard otherwise is marked.</li>
 *   <li>Nothing heard: try again — not a mistake.</li>
 * </ul>
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Reading {
  private static final Pattern NOT_A_LETTER = Pattern.compile("[^\\p{L}\\s]");
  private static final Pattern SPACES = Pattern.compile("\\s+");
  private static final String SPACE = " ";
  private static final String NOTHING = "";
  /** From this many letters a word may be one letter off. */
  private static final int FORGIVING_LENGTH = 5;
  /** The vowels of the three languages, and those the service hears in their place. */
  private static final String VOWELS = "аеєиіїоуюяыэёaeiouyąęó";

  /** One part of the text as it was read: a syllable or a word, right or not, and what was heard instead. */
  public record Segment(String text, boolean correct, String heard) {}

  /** The verdict: how it went, what was heard, and the parts. */
  public record Result(ReadingStatus status, String transcript, List<Segment> segments) {}

  /** Lower case, letters and spaces only (apostrophes and punctuation go), one space between words. */
  public static String normalise(String text) {
    if (text == null) return NOTHING;
    String lower = text.toLowerCase(Locale.ROOT).replace('ё', 'е');
    return SPACES.matcher(NOT_A_LETTER.matcher(lower).replaceAll(NOTHING)).replaceAll(SPACE).strip();
  }

  /** Levenshtein distance. */
  public static int distance(String a, String b) {
    int[] prev = new int[b.length() + 1];
    int[] cur = new int[b.length() + 1];
    for (int j = 0; j <= b.length(); j++) prev[j] = j;
    for (int i = 1; i <= a.length(); i++) {
      cur[0] = i;
      for (int j = 1; j <= b.length(); j++) {
        int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
        cur[j] = Math.min(Math.min(cur[j - 1] + 1, prev[j] + 1), prev[j - 1] + cost);
      }
      int[] swap = prev;
      prev = cur;
      cur = swap;
    }
    return prev[b.length()];
  }

  /**
   * The same word: exactly, or — from five letters — with one vowel heard as another (the service mixes и/ы, е/є
   * in a child's voice). Another consonant is another reading: «молото» is not «молоко».
   */
  private static boolean sameWord(String expected, String heard) {
    if (expected.equals(heard)) return true;
    if (expected.length() < FORGIVING_LENGTH || expected.length() != heard.length()) return false;
    int off = -1;
    for (int i = 0; i < expected.length(); i++) {
      if (expected.charAt(i) == heard.charAt(i)) continue;
      if (off >= 0) return false;
      off = i;
    }
    return VOWELS.indexOf(expected.charAt(off)) >= 0 && VOWELS.indexOf(heard.charAt(off)) >= 0;
  }

  /**
   * The verdict on one reading. `heard` — the versions the service heard, the likeliest first; `syllables` — the
   * word cut into syllables (for a word); `accepted` — other spoken forms of a letter or a sound.
   */
  public static Result evaluate(ReadingStage stage, String expected, List<String> syllables, List<String> accepted, List<String> heard) {
    List<String> versions = new ArrayList<>();
    for (String h : heard) {
      String n = normalise(h);
      if (!n.isEmpty()) versions.add(n);
    }
    if (versions.isEmpty()) return new Result(ReadingStatus.RETRY_AUDIO, NOTHING, List.of());
    String target = normalise(expected);
    if (stage == ReadingStage.SENTENCE) return sentence(target, versions);
    if (!stage.wordLike()) return shortOne(target, accepted, versions);
    return word(target, syllables, versions);
  }

  private static Result shortOne(String target, List<String> accepted, List<String> versions) {
    List<String> forms = new ArrayList<>(List.of(target));
    for (String a : accepted) forms.add(normalise(a));
    for (String v : versions) {
      String joined = v.replace(SPACE, NOTHING);
      for (String f : forms) {
        if (f.isEmpty()) continue;
        if (joined.equals(f) || List.of(v.split(SPACE)).contains(f)) return new Result(ReadingStatus.CORRECT, v, List.of(new Segment(target, true, v)));
      }
    }
    return new Result(ReadingStatus.PARTIAL_ERROR, versions.get(0), List.of(new Segment(target, false, versions.get(0))));
  }

  private static Result word(String target, List<String> syllables, List<String> versions) {
    String best = versions.get(0);
    int bestOff = Integer.MAX_VALUE;
    for (String v : versions) {
      // The word may come back among other words («мама мама»), or split («ма ма»).
      List<String> tries = new ArrayList<>(List.of(v.replace(SPACE, NOTHING)));
      tries.addAll(List.of(v.split(SPACE)));
      for (String t : tries) {
        int off = distance(target, t);
        if (off < bestOff) {
          bestOff = off;
          best = t;
        }
      }
    }
    List<String> parts = syllables == null || syllables.isEmpty() ? List.of(target) : syllables.stream().map(Reading::normalise).toList();
    if (sameWord(target, best)) return new Result(ReadingStatus.CORRECT, best, parts.stream().map((p) -> new Segment(p, true, p)).toList());
    List<Segment> segments = new ArrayList<>();
    int at = 0;
    for (String p : parts) {
      int end = Math.min(best.length(), at + p.length());
      String there = at < best.length() ? best.substring(at, end) : NOTHING;
      segments.add(new Segment(p, there.equals(p), there));
      at += p.length();
    }
    // Every syllable in place but the word longer or shorter: the last one is where it went off.
    if (segments.stream().allMatch(Segment::correct)) {
      Segment last = segments.remove(segments.size() - 1);
      segments.add(new Segment(last.text(), false, best.length() > at - last.text().length() ? best.substring(at - last.text().length()) : NOTHING));
    }
    return new Result(ReadingStatus.PARTIAL_ERROR, best, segments);
  }

  private static Result sentence(String target, List<String> versions) {
    String[] want = target.split(SPACE);
    Result best = null;
    int bestRight = -1;
    for (String v : versions) {
      String[] got = v.split(SPACE);
      // The longest run of words in order, a word «the same» when it is (almost) the same word.
      int[][] lcs = new int[want.length + 1][got.length + 1];
      for (int i = want.length - 1; i >= 0; i--) {
        for (int j = got.length - 1; j >= 0; j--) {
          lcs[i][j] = sameWord(want[i], got[j]) ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
        }
      }
      List<Segment> segments = new ArrayList<>();
      int i = 0;
      int j = 0;
      while (i < want.length) {
        if (j < got.length && sameWord(want[i], got[j])) {
          segments.add(new Segment(want[i], true, got[j]));
          i++;
          j++;
        } else if (j < got.length && lcs[i][j + 1] >= lcs[i + 1][j]) {
          j++;
        } else {
          // Heard otherwise: the word that stood in its place, if one did.
          segments.add(new Segment(want[i], false, j < got.length ? got[j] : NOTHING));
          i++;
        }
      }
      int right = (int) segments.stream().filter(Segment::correct).count();
      if (right > bestRight) {
        bestRight = right;
        best = new Result(right == want.length ? ReadingStatus.CORRECT : ReadingStatus.PARTIAL_ERROR, v, segments);
      }
    }
    return best;
  }
}
