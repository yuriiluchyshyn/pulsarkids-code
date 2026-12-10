package com.pulsarkids.api.core.speech;

import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Every punctuation mark is heard as a pause (`docs/product/voice-guide.md`).
 * The texts are never edited for it: this is the last step before Google, so
 * every phrase of the game, whoever wrote it, is read with its pauses.
 *
 * A voice that keeps SSML pauses (Wavenet, Standard, Neural2) is handed SSML
 * with a `<break>` of a set length after each mark. A Chirp voice takes SSML
 * pauses only as a loose hint (a 50 ms break came out as more than a second,
 * and its `[pause]` tags are refused for `uk-UA`), so it is handed plain text
 * with stronger marks instead: a dash becomes a comma, a colon, a semicolon or
 * an ellipsis inside the phrase a full stop.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Pauses {
  /** A dash between words (never one between digits: «4–10» is a range), with the mark before it, if any. */
  private static final Pattern DASH = Pattern.compile("([,.!?:;…]?)\\s+[—–]\\s+");
  /** A dash a line opens with (a line of dialogue): not read at all. */
  private static final Pattern LEADING_DASH = Pattern.compile("^\\s*[—–]\\s+");
  /** A mark inside the phrase: one or more of them, then a space and more words (not a dash's pause, which holds the mark already). */
  private static final Pattern MARK = Pattern.compile("([,:;]|[.!?…]+)(\\s+)(?=[^\\s\u0001])");
  /** A pause while the text is still plain: `\u0001<ms>\u0002`, made a `<break>` once the text is escaped. */
  private static final Pattern HELD = Pattern.compile("\u0001(\\d+)\u0002");
  /** The same for a Chirp voice: the marks it runs on over, and the first letter after them. */
  private static final Pattern WEAK_MARK = Pattern.compile("(?:[:;]|…|\\.{3})\\s+(\\p{L})");

  private static final String CHIRP = "-Chirp";
  private static final String SPEAK_OPEN = "<speak>";
  private static final String SPEAK_CLOSE = "</speak>";
  private static final String BREAK = "<break time=\"%dms\"/>";
  private static final String COMMA = ", ";
  private static final String STOP = ". ";

  /** How long each pause is, in ms (the same table as the reels' `reading`). */
  private static final int DASH_MS = 300;
  private static final int COLON_MS = 200;
  private static final int COMMA_MS = 120;
  private static final int STOP_MS = 350;

  /** Whether `voice` keeps the length of an SSML pause (every Google voice but Chirp). */
  public static boolean keepsBreaks(String voice) {
    return voice != null && !voice.contains(CHIRP);
  }

  /** SSML for a voice that keeps pauses: a `<break>` after every mark inside the phrase. */
  public static String ssml(String text) {
    String undashed = LEADING_DASH.matcher(text).replaceFirst("");
    String dashed = DASH.matcher(undashed).replaceAll((m) -> Matcher.quoteReplacement(m.group(1) + " " + held(DASH_MS) + " "));
    String marked = MARK.matcher(dashed).replaceAll((m) -> Matcher.quoteReplacement(m.group(1) + held(lengthAfter(m.group(1))) + m.group(2)));
    String breaks = HELD.matcher(escape(marked)).replaceAll((m) -> Matcher.quoteReplacement(pause(Integer.parseInt(m.group(1)))));
    return SPEAK_OPEN + breaks + SPEAK_CLOSE;
  }

  /** Plain text for a Chirp voice: the marks it would run on over made ones it stops at. */
  public static String stronger(String text) {
    String undashed = DASH.matcher(LEADING_DASH.matcher(text).replaceFirst("")).replaceAll((m) -> {
      String mark = m.group(1);
      return mark.isEmpty() || ",:;".contains(mark) ? COMMA : mark + " ";
    });
    return WEAK_MARK.matcher(undashed).replaceAll((m) -> STOP + m.group(1).toUpperCase(Locale.ROOT));
  }

  private static int lengthAfter(String mark) {
    return switch (mark) {
      case "," -> COMMA_MS;
      case ":", ";" -> COLON_MS;
      default -> STOP_MS;
    };
  }

  private static String held(int ms) {
    return "\u0001" + ms + "\u0002";
  }

  private static String pause(int ms) {
    return String.format(Locale.ROOT, BREAK, ms);
  }

  private static String escape(String text) {
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
  }
}
