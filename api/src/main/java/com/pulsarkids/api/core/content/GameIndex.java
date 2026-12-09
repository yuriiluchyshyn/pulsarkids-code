package com.pulsarkids.api.core.content;

import com.pulsarkids.api.common.json.Json;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.model.Wire;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The games there are and the plans each is open in when the owner has chosen nothing — `games.json`, written by
 * `npm run catalog` in `game/` (a game new to the file takes its card's `defaultPlans`; one already there is left alone).
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class GameIndex {
  private static final String FILE = "/content/games.json";
  private static final Map<String, Map<String, String>> TITLES = new LinkedHashMap<>();
  private static final Map<String, Set<PlanTier>> GAMES = read();

  private static Map<String, Set<PlanTier>> read() {
    Map<String, Set<PlanTier>> out = new LinkedHashMap<>();
    try (InputStream in = GameIndex.class.getResourceAsStream(FILE)) {
      for (JsonNode game : Json.MAPPER.readTree(in)) {
        Set<PlanTier> plans = EnumSet.noneOf(PlanTier.class);
        for (JsonNode plan : game.get(Fields.PLANS)) {
          PlanTier tier = Wire.of(PlanTier.class, plan);
          if (tier != null) plans.add(tier);
        }
        String id = game.get(Fields.ID).asText();
        out.put(id, plans);
        Map<String, String> titles = new LinkedHashMap<>();
        if (game.has(Fields.TITLE)) game.get(Fields.TITLE).properties().forEach((title) -> titles.put(title.getKey(), title.getValue().asText()));
        TITLES.put(id, titles);
      }
    } catch (IOException err) {
      throw new IllegalStateException("games.json not read", err);
    }
    return Collections.unmodifiableMap(out);
  }

  public static Set<String> ids() {
    return GAMES.keySet();
  }

  public static boolean has(String gameId) {
    return GAMES.containsKey(gameId);
  }

  /** Whether a game is in a language's catalogue. */
  public static boolean inLang(String gameId, Lang lang) {
    return TITLES.getOrDefault(gameId, Map.of()).containsKey(lang.wire());
  }

  /** A game's name in a language, else in any it has, else its id. */
  public static String title(String gameId, Lang lang) {
    Map<String, String> titles = TITLES.getOrDefault(gameId, Map.of());
    return titles.getOrDefault(lang.wire(), titles.values().stream().findFirst().orElse(gameId));
  }

  /** A game the file does not know (a client newer than the API) is open: nothing is taken from a child by mistake. */
  public static boolean openByDefault(String gameId, PlanTier tier) {
    Set<PlanTier> plans = GAMES.get(gameId);
    return plans == null || plans.contains(tier);
  }
}
