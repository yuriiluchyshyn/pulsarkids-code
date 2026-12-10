package com.pulsarkids.api.core.plans;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The lines of a plan's card that depend on what the plan opens. The words are Stripe's; a line that tells of a right
 * begins with its mark — `{if_themes}Усі власні теми: …` — and is shown only while the plan has the right
 * (`/admin/settings/plans`), so the card and the game never disagree. The mark itself is never shown. A mark nothing knows
 * hides its line: better one line less than a promise no one keeps.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class PlanLines {
  /** The holes of a line, the words `said` fills them with. */
  public static final String KIDS = "kids";
  public static final String MINUTES = "minutes";
  public static final String GAMES = "games";
  public static final String OPEN_GAMES = "open_games";
  public static final String TOPICS = "topics";
  private static final Pattern MARK = Pattern.compile("^\\{if_([a-z]+)}\\s*");
  /** A number of the plan the clients put into a line (`@pulsar/plans` `fillCounts`). */
  private static final Pattern HOLE = Pattern.compile("\\{(games|open_games|topics|kids|minutes)}");
  /** Any hole left: a line with one is never said. */
  private static final Pattern ANY_HOLE = Pattern.compile("\\{[a-z_]+}");
  /** The mark of a line said on every plan's card; only the cards care about it. */
  private static final String KEEP = "{keep}";

  /** The lines of every language, as these rights show them. */
  public static Map<String, Object> shown(Map<?, ?> features, PlanRights rights) {
    Map<String, Object> out = new LinkedHashMap<>();
    features.forEach((lang, lines) -> out.put(String.valueOf(lang), shown((List<?>) lines, rights)));
    return out;
  }

  static List<String> shown(List<?> lines, PlanRights rights) {
    List<String> out = new ArrayList<>();
    for (Object each : lines) {
      String line = String.valueOf(each);
      Matcher mark = MARK.matcher(line);
      if (!mark.find()) out.add(line);
      else if (has(rights, mark.group(1))) out.add(line.substring(mark.end()));
    }
    return out;
  }

  /**
   * The lines as a letter says them: judged by the rights (`shown`; null — no line of a right), each hole filled with its word from `words`
   * (`kids`, `minutes`, `games`, `open_games`, `topics`), `{keep}` taken off. A line with a hole left unfilled is not
   * said — a letter never shows a mark.
   */
  public static List<String> said(List<?> lines, PlanRights rights, Map<String, String> words) {
    List<String> out = new ArrayList<>();
    for (String line : shown(lines, rights)) {
      Matcher hole = HOLE.matcher(line.replace(KEEP, ""));
      StringBuilder filled = new StringBuilder();
      while (hole.find()) hole.appendReplacement(filled, Matcher.quoteReplacement(words.getOrDefault(hole.group(1), hole.group())));
      hole.appendTail(filled);
      String text = filled.toString().strip();
      if (!text.isEmpty() && !ANY_HOLE.matcher(text).find()) out.add(text);
    }
    return out;
  }

  private static boolean has(PlanRights rights, String right) {
    if (rights == null) return false;
    return switch (right) {
      case "time" -> rights.timeControl();
      // The plan's own minutes: where the parents do not set the time.
      case "minutes" -> !rights.timeControl() && rights.dailyMinutes() != null;
      case "goals" -> rights.familyGoals();
      case "progress" -> rights.progress();
      case "themes" -> rights.customThemes();
      case "level" -> rights.startLevel();
      default -> false;
    };
  }
}
