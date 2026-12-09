package com.pulsarkids.api.web.plans;

import com.pulsarkids.api.model.plans.PlanFields;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.common.aop.AdminOnly;
import com.pulsarkids.api.http.Routes;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.content.GameIndex;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.plans.PlanRights;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.plans.PlansService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.LinkedHashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin: what each plan opens in the game (`core/plans/PlanRights`, `wk_plans` and `wk_plan_games`).
 *
 *   GET /api/admin/plans-config  → { plans: { <id>: { …rights, games: { <game>: open }, chosen: { <game>: open } } } }
 *   PUT /api/admin/plans-config  { plans: { <id>: { …changed rights, games?: { <game>: true|false|null } } } } → the same
 *
 * `games` in the answer is every game as it stands; `chosen` — only the owner's own choices. 400 `invalid_plan_rights`
 * keeps nothing. Requires `x-admin-key`.
 */
@AdminOnly
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.ADMIN_PLANS)
public class AdminPlansController extends ApiController {
  private final PlansService plans;
  private final CatalogService catalogs;

  @GetMapping
  public ResponseEntity<Object> get(HttpServletRequest request) {
    return view();
  }

  @PutMapping
  public ResponseEntity<Object> put(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    if (!plans.edit(Json.at(body, Fields.PLANS))) throw new HttpError(ApiError.INVALID_PLAN_RIGHTS);
    // The children a plan includes and what is shown of the plans come from here: what was made of them is dropped.
    catalogs.forgetCatalog();
    return view();
  }

  private ResponseEntity<Object> view() {
    Map<String, Object> out = new LinkedHashMap<>();
    for (PlanRights rights : plans.stored().values()) {
      Map<String, Object> plan = rights.view();
      Map<String, Object> games = new LinkedHashMap<>();
      for (String id : GameIndex.ids()) games.put(id, rights.open(id));
      plan.put(Fields.GAMES, games);
      plan.put(PlanFields.CHOSEN, rights.games());
      out.put(rights.tier().wire(), plan);
    }
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(Json.map(Fields.PLANS, out));
  }
}
