package com.pulsarkids.api.core.plans;

import com.pulsarkids.api.model.plans.PlanFields;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.content.GameIndex;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.marketing.ItemStatus;
import com.pulsarkids.api.model.Lang;
import java.util.Collection;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * How many games a plan opens, per language — the numbers of its card («20 ігор із 50»): the games of the language's
 * catalogue without those the owner put away or has not opened yet (`Availability`), and of those the ones the plan
 * opens (`PlanRights.open`).
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class PlanGames {
  private static final String COLON = ":";

  /** `{ <lang>: { open, all, topics } }`; `availability` — as `Availability.forCountry` answers. */
  public static Map<String, Object> counts(PlanRights rights, Map<String, Object> availability) {
    Set<String> noGames = away(availability, Fields.GAMES);
    Set<String> noGalaxies = away(availability, Fields.GALAXIES);
    Map<String, Object> out = new LinkedHashMap<>();
    for (Lang lang : Lang.values()) {
      int all = 0;
      int open = 0;
      Set<String> topics = new HashSet<>();
      for (String id : GameIndex.ids()) {
        String galaxy = id.substring(0, id.indexOf(COLON));
        if (!GameIndex.inLang(id, lang) || noGames.contains(id) || noGalaxies.contains(galaxy)) continue;
        all += 1;
        if (!rights.open(id)) continue;
        open += 1;
        topics.add(galaxy);
      }
      out.put(lang.wire(), Json.map(Fields.OPEN_COUNT, open, PlanFields.ALL_COUNT, all, PlanFields.TOPICS, topics.size()));
    }
    return out;
  }

  private static Set<String> away(Map<String, Object> availability, String part) {
    Set<String> out = new HashSet<>();
    if (!(availability.get(part) instanceof Map<?, ?> lists)) return out;
    for (ItemStatus status : new ItemStatus[] {ItemStatus.HIDDEN, ItemStatus.SOON}) {
      if (lists.get(status.wire()) instanceof Collection<?> keys) keys.forEach((key) -> out.add(String.valueOf(key)));
    }
    return out;
  }
}
