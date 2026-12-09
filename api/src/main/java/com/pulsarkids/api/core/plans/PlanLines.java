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
  private static final Pattern MARK = Pattern.compile("^\\{if_([a-z]+)}\\s*");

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

  private static boolean has(PlanRights rights, String right) {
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
