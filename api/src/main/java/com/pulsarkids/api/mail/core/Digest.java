package com.pulsarkids.api.mail.core;

import com.pulsarkids.api.common.time.Weeks;
import com.pulsarkids.api.mail.model.digest.DigestSubject;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import java.time.DateTimeException;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The rules of the weekly digest with no Spring and no database in them: when an account's digest is due (Friday,
 * 18:30 in the parent's time zone), which week it is, which language it is written in, and what a child did in the
 * week — the difference between what the child has now and what it had when the last digest was made.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Digest {
  /** The zone of a parent whose browser has not told one yet (the spec's default). */
  public static final ZoneId DEFAULT_ZONE = Weeks.DEFAULT_ZONE;
  public static final DayOfWeek DAY = DayOfWeek.FRIDAY;
  /** When the letter comes; Brevo sends it then. */
  public static final LocalTime AT = LocalTime.of(18, 30);
  /** From when it is made and handed to Brevo: close to its hour, so the week told is the week and little can change meanwhile. */
  public static final LocalTime FROM = LocalTime.of(17, 30);
  /** The country a language is told by when the parent never chose one: Ukraine and Poland, else English. */
  private static final Map<String, Lang> COUNTRY_LANG = Map.of("ua", Lang.UK, "pl", Lang.PL);
  private static final char KEY_MARK = '#';
  private static final String SEPARATOR = ":";

  /** A child's counters at one moment: tasks done, artifacts earned, the step of every path (`module:sub`). */
  public record Snapshot(int tasks, int artifacts, Map<String, Integer> steps) {}

  /**
   * One child's week: tasks done, artifacts earned, steps climbed per galaxy (only those with any), games begun.
   * `everPlayed` — the child has done anything at all; a child that never did is left out of the letter.
   */
  public record Week(int tasks, int artifacts, Map<DigestSubject, Integer> steps, int newGames, boolean everPlayed) {
    public boolean quiet() {
      return tasks == 0 && newGames == 0 && steps.isEmpty();
    }
  }

  /** A zone the browser named, or the default when it named none or none we know. */
  public static ZoneId zoneOf(String name) {
    return Weeks.zoneOf(name);
  }

  /** Whether a zone's name is one Java knows (what the API keeps). */
  public static boolean knownZone(String name) {
    if (name == null || name.isBlank() || name.length() > 64) return false;
    try {
      ZoneId.of(name.strip());
      return true;
    } catch (DateTimeException err) {
      return false;
    }
  }

  /** The moment Brevo is to send a letter made now; null — its hour is past, at once. */
  public static Instant sendAt(Instant now, ZoneId zone) {
    Instant at = now.atZone(zone).with(AT).toInstant();
    return at.isAfter(now) ? at : null;
  }

  /** It is Friday after 17:30 where the parent is (and still Friday: a late pass does not mail on Saturday). */
  public static boolean due(Instant now, ZoneId zone) {
    ZonedDateTime local = now.atZone(zone);
    return local.getDayOfWeek() == DAY && !local.toLocalTime().isBefore(FROM);
  }

  /** The ISO week the parent is in — one digest each (`2026-W47`). */
  public static String weekKey(Instant now, ZoneId zone) {
    return Weeks.key(now, zone);
  }

  /** The language of a parent's letters: the cabinet's, else the country's, else English. */
  public static Lang langOf(String lang, String country) {
    Lang chosen = Wire.of(Lang.class, lang);
    if (chosen != null) return chosen;
    Lang byCountry = country == null ? null : COUNTRY_LANG.get(country.toLowerCase(Locale.ROOT));
    return byCountry == null ? Lang.FALLBACK : byCountry;
  }

  /** Whether a row of `wk_child_progress` is the step of a path (not `#plays`, `#best` or a ledger key). */
  public static boolean isPathStep(String module, String sub) {
    return Wire.of(DigestSubject.class, module) != null && sub != null && sub.indexOf(KEY_MARK) < 0;
  }

  public static String stepKey(String module, String sub) {
    return module + SEPARATOR + sub;
  }

  /** The levels climbed in each game between two snapshots (`module:sub` → levels), only the games climbed. */
  public static Map<String, Integer> moved(Snapshot base, Snapshot now) {
    Map<String, Integer> out = new LinkedHashMap<>();
    for (Map.Entry<String, Integer> path : now.steps().entrySet()) {
      Integer before = base.steps().get(path.getKey());
      int climbed = path.getValue() - (before == null ? 1 : before);
      if (climbed > 0) out.put(path.getKey(), climbed);
    }
    return out;
  }

  /** What changed between two snapshots; a counter that went down (a parent moved a path back) counts as nothing. */
  public static Week between(Snapshot base, Snapshot now) {
    Map<DigestSubject, Integer> steps = new EnumMap<>(DigestSubject.class);
    int newGames = 0;
    for (Map.Entry<String, Integer> path : now.steps().entrySet()) {
      Integer before = base.steps().get(path.getKey());
      if (before == null) newGames++;
      int climbed = Math.max(0, path.getValue() - (before == null ? 1 : before));
      if (climbed == 0) continue;
      DigestSubject subject = Wire.of(DigestSubject.class, path.getKey().substring(0, path.getKey().indexOf(SEPARATOR)));
      if (subject != null) steps.merge(subject, climbed, Integer::sum);
    }
    Map<DigestSubject, Integer> ordered = new LinkedHashMap<>();
    steps.entrySet().stream().sorted(Map.Entry.<DigestSubject, Integer>comparingByValue().reversed()).forEach((e) -> ordered.put(e.getKey(), e.getValue()));
    boolean everPlayed = now.tasks() > 0 || !now.steps().isEmpty();
    return new Week(Math.max(0, now.tasks() - base.tasks()), Math.max(0, now.artifacts() - base.artifacts()), ordered, newGames, everPlayed);
  }
}
