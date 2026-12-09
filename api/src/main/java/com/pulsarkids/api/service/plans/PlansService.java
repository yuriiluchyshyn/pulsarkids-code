package com.pulsarkids.api.service.plans;

import com.pulsarkids.api.service.schema.SchemaService;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.plans.PlanRights;
import com.pulsarkids.api.data.plans.PlanGame;
import com.pulsarkids.api.data.plans.PlanRow;
import com.pulsarkids.api.data.plans.PlanGameRepository;
import com.pulsarkids.api.data.plans.PlanRowRepository;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.model.Wire;
import java.time.Instant;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * What each plan opens in the game, as the owner set it (`/admin/settings/plans`): `wk_plans` and `wk_plan_games`. Read at
 * most every `TTL_MS`; with the database out of reach, what was read last, else the defaults (`PlanRights.defaults`).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PlansService {
  private static final long TTL_MS = 10_000;

  private final PlanRowRepository rows;
  private final PlanGameRepository games;
  private final SchemaService schema;
  private final TransactionTemplate tx;
  private volatile Map<PlanTier, PlanRights> kept;
  private volatile long keptAt;

  public Map<PlanTier, PlanRights> all() {
    Map<PlanTier, PlanRights> known = kept;
    if (known != null && System.currentTimeMillis() - keptAt < TTL_MS) return known;
    try {
      return stored();
    } catch (RuntimeException err) {
      log.error("[plans] not read: {}", err.getMessage());
      if (known != null) return known;
      Map<PlanTier, PlanRights> defaults = new EnumMap<>(PlanTier.class);
      for (PlanTier tier : PlanTier.values()) defaults.put(tier, PlanRights.defaults(tier));
      return defaults;
    }
  }

  public PlanRights of(PlanTier tier) {
    return all().get(tier);
  }

  /** The plans as the database has them this moment — what the admin panel shows and edits. */
  public Map<PlanTier, PlanRights> stored() {
    schema.ensure();
    Map<PlanTier, PlanRights> read = tx.execute((status) -> {
      Map<String, Map<String, Boolean>> chosen = new HashMap<>();
      for (PlanGame game : games.findAll()) chosen.computeIfAbsent(game.getId().planId(), (id) -> new HashMap<>()).put(game.getId().gameId(), game.isOpen());
      Map<PlanTier, PlanRights> out = new EnumMap<>(PlanTier.class);
      for (PlanTier tier : PlanTier.values()) {
        Map<String, Boolean> own = chosen.getOrDefault(tier.wire(), Map.of());
        PlanRights base = PlanRights.defaults(tier);
        PlanRow row = rows.findById(tier.wire()).orElse(null);
        out.put(tier, row == null
            ? new PlanRights(tier, base.childrenIncluded(), base.dailyMinutes(), base.onSite(), base.onPaywall(), base.timeControl(), base.familyGoals(), base.progress(), base.customThemes(), base.startLevel(), Map.copyOf(own))
            : new PlanRights(tier, row.getChildrenIncluded(), row.getDailyMinutes(), row.isOnSite(), row.isOnPaywall(), row.isTimeControl(), row.isFamilyGoals(), row.isProgress(), row.isCustomThemes(), row.isStartLevel(), Map.copyOf(own)));
      }
      return out;
    });
    kept = read;
    keptAt = System.currentTimeMillis();
    return read;
  }

  /** The owner's edit, plan id → what changes; false — something cannot be kept, nothing is. */
  public boolean edit(JsonNode plans) {
    if (plans == null || !plans.isObject() || plans.isEmpty()) return false;
    Map<PlanTier, PlanRights> now = stored();
    Map<PlanTier, PlanRights> next = new EnumMap<>(PlanTier.class);
    for (Map.Entry<String, JsonNode> entry : plans.properties()) {
      PlanTier tier = Wire.of(PlanTier.class, entry.getKey());
      PlanRights edited = tier == null ? null : now.get(tier).edited(entry.getValue());
      if (edited == null) return false;
      next.put(tier, edited);
    }
    tx.executeWithoutResult((status) -> next.values().forEach(this::write));
    stored();
    return true;
  }

  private void write(PlanRights rights) {
    String id = rights.tier().wire();
    PlanRow row = rows.findById(id).orElseGet(() -> {
      PlanRow made = new PlanRow();
      made.setPlanId(id);
      return made;
    });
    row.setChildrenIncluded(rights.childrenIncluded());
    row.setDailyMinutes(rights.dailyMinutes());
    row.setOnSite(rights.onSite());
    row.setOnPaywall(rights.onPaywall());
    row.setTimeControl(rights.timeControl());
    row.setFamilyGoals(rights.familyGoals());
    row.setProgress(rights.progress());
    row.setCustomThemes(rights.customThemes());
    row.setStartLevel(rights.startLevel());
    row.setUpdatedAt(Instant.now());
    rows.saveAndFlush(row);
    games.clear(id);
    rights.games().forEach((game, open) -> games.save(new PlanGame(id, game, open)));
  }

  /** Forgets what was read (tests). */
  public void forget() {
    keptAt = 0;
  }
}
