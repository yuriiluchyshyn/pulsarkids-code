package com.pulsarkids.api.core.account;

import com.pulsarkids.api.common.json.Json;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The journals of a child as the save may keep them — what the child noted in the journal
 * games (the Observation galaxy: the weather each morning), by game and by day:
 * `{"observation:weather": {"2026-11-05": {"at": "<ISO>", "answers": {"sky": "clear", …}}}}`.
 *
 * The server does not know what a game asks: it keeps an answer when it is a short text, a
 * list of them, a number or a time (`{h, m}`), and drops what it does not understand rather
 * than repairing it. The same limits are the game's (`core/game/journal/journal.ts`) —
 * change both together. Pure.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Journal {
  /** Days kept per journal; the oldest go first. */
  public static final int MAX_DAYS = 400;
  public static final int MAX_JOURNALS = 20;
  static final int MAX_ANSWERS = 24;
  static final int MAX_CHOICES = 12;
  static final int MAX_TEXT = 40;

  private static final Pattern KEY = Pattern.compile("^[a-z][a-z0-9_]*:[a-z][a-z0-9_]*$");
  private static final Pattern DAY = Pattern.compile("^\\d{4}-\\d{2}-\\d{2}$");
  private static final Pattern ID = Pattern.compile("^[a-zA-Z][a-zA-Z0-9_]*$");

  /** The journals of a save, cleaned and capped; an empty object for anything else. */
  public static ObjectNode sanitize(JsonNode raw) {
    ObjectNode out = Json.object();
    if (raw == null || !raw.isObject()) return out;
    for (Map.Entry<String, JsonNode> journal : raw.properties()) {
      if (out.size() >= MAX_JOURNALS) break;
      if (!KEY.matcher(journal.getKey()).matches() || !journal.getValue().isObject()) continue;
      List<String> days = new ArrayList<>();
      ObjectNode kept = Json.object();
      for (Map.Entry<String, JsonNode> day : journal.getValue().properties()) {
        if (!isDay(day.getKey())) continue;
        ObjectNode entry = entry(day.getValue());
        if (entry == null) continue;
        kept.set(day.getKey(), entry);
        days.add(day.getKey());
      }
      if (days.isEmpty()) continue;
      // The newest MAX_DAYS: day keys sort as dates.
      days.sort(null);
      ObjectNode newest = Json.object();
      for (String day : days.subList(Math.max(0, days.size() - MAX_DAYS), days.size())) newest.set(day, kept.get(day));
      out.set(journal.getKey(), newest);
    }
    return out;
  }

  static boolean isDay(String key) {
    if (!DAY.matcher(key).matches()) return false;
    try {
      LocalDate.parse(key);
      return true;
    } catch (DateTimeParseException err) {
      return false;
    }
  }

  private static ObjectNode entry(JsonNode raw) {
    if (raw == null || !raw.isObject()) return null;
    String at = Json.text(raw.get("at"));
    JsonNode answers = raw.get("answers");
    if (at == null || at.length() > 40 || answers == null || !answers.isObject()) return null;
    try {
      Instant.parse(at);
    } catch (DateTimeParseException err) {
      return null;
    }
    ObjectNode kept = Json.object();
    for (Map.Entry<String, JsonNode> answer : answers.properties()) {
      if (kept.size() >= MAX_ANSWERS) break;
      if (!ID.matcher(answer.getKey()).matches()) continue;
      JsonNode value = answer(answer.getValue());
      if (value != null) kept.set(answer.getKey(), value);
    }
    if (kept.isEmpty()) return null;
    ObjectNode entry = Json.object();
    entry.put("at", at);
    entry.set("answers", kept);
    return entry;
  }

  private static boolean isChoice(JsonNode node) {
    return node != null && node.isTextual() && !node.textValue().isEmpty() && node.textValue().length() <= MAX_TEXT;
  }

  private static JsonNode answer(JsonNode value) {
    if (isChoice(value)) return value;
    if (value.isNumber()) {
      double n = value.doubleValue();
      return Double.isFinite(n) ? Json.MAPPER.getNodeFactory().numberNode(Math.round(n * 100) / 100.0) : null;
    }
    if (value.isArray()) {
      Set<String> picked = new LinkedHashSet<>();
      for (JsonNode choice : value) if (isChoice(choice) && picked.size() < MAX_CHOICES) picked.add(choice.textValue());
      ArrayNode out = Json.array();
      picked.forEach(out::add);
      return out;
    }
    if (value.isObject() && value.size() == 2 && Json.isInt(value.get("h")) && Json.isInt(value.get("m"))) {
      long h = Json.intOf(value.get("h"));
      long m = Json.intOf(value.get("m"));
      if (h < 0 || h > 23 || m < 0 || m > 59) return null;
      ObjectNode time = Json.object();
      time.put("h", h);
      time.put("m", m);
      return time;
    }
    return null;
  }
}
