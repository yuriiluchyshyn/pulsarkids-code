package com.pulsarkids.api.web.child;

import com.pulsarkids.api.http.Routes;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.core.content.GameIndex;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.service.child.ActivityService;
import com.pulsarkids.api.service.child.GameSessionService;
import com.pulsarkids.api.service.schema.SchemaService;
import com.pulsarkids.api.service.billing.SubscriptionService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * What a child does that only the parents are told:
 *
 *   POST /api/child/locked-game  { childId?, gameId }   a game closed in the plan was touched
 *   POST /api/child/quality      { childId?, gameId, atOnce, firstMistakes, repeatMistakes }   tasks of one go of a game
 *   POST /api/child/facts        { childId?, gameId, facts: [id] }   the facts told in one go of a game (`core/content/FactBook`)
 *   GET  /api/parent/quality?childId=…  → { rows: [{ game, week, atOnce, firstMistakes, repeatMistakes }] }
 *                                a parent's session; 403 `plan_required` where the plan shows no progress
 */
@RestController
@RequiredArgsConstructor
public class ActivityController extends ApiController {
  /** No go of a game has more tasks than this. */
  private static final int MOST = 200;
  /** Nor does one go tell more facts. */
  private static final int MOST_FACTS = 50;

  private final ActivityService activity;
  private final GameSessionService games;
  private final SubscriptionService subscriptions;
  private final SchemaService schema;

  private String childOf(Auth.User user, String named) {
    String childId = named == null ? user.childId() : named;
    if (!games.mayPlay(user, childId)) throw new HttpError(ApiError.INVALID_CHILD_PROFILE_ID);
    return childId;
  }

  private static String gameOf(JsonNode body) {
    String game = Json.text(Json.at(body, Fields.GAME_ID));
    if (game == null || !GameIndex.has(game)) throw new HttpError(ApiError.INVALID_REQUEST);
    return game;
  }

  private static int count(JsonNode body, String field) {
    JsonNode raw = Json.at(body, field);
    if (!Json.isInt(raw) || Json.intOf(raw) < 0 || Json.intOf(raw) > MOST) throw new HttpError(ApiError.INVALID_REQUEST);
    return (int) Json.intOf(raw);
  }

  @PostMapping(Routes.LOCKED_GAME)
  public ResponseEntity<Object> locked(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = Requests.requireUser(request);
    schema.ensure();
    activity.touched((int) user.id(), childOf(user, Json.text(Json.at(body, Fields.CHILD_ID))), gameOf(body));
    return ok(Fields.OK, true);
  }

  @PostMapping(Routes.CHILD_QUALITY)
  public ResponseEntity<Object> played(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = Requests.requireUser(request);
    schema.ensure();
    String child = childOf(user, Json.text(Json.at(body, Fields.CHILD_ID)));
    activity.played((int) user.id(), child, gameOf(body), count(body, Fields.AT_ONCE), count(body, Fields.FIRST_MISTAKES), count(body, Fields.REPEAT_MISTAKES));
    return ok(Fields.OK, true);
  }

  @PostMapping(Routes.CHILD_FACTS)
  public ResponseEntity<Object> told(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = Requests.requireUser(request);
    schema.ensure();
    JsonNode ids = Json.at(body, Fields.FACTS);
    if (ids == null || !ids.isArray() || ids.size() > MOST_FACTS) throw new HttpError(ApiError.INVALID_REQUEST);
    List<String> told = new ArrayList<>();
    for (JsonNode id : ids) if (id.isTextual()) told.add(id.textValue());
    activity.told((int) user.id(), childOf(user, Json.text(Json.at(body, Fields.CHILD_ID))), gameOf(body), told);
    return ok(Fields.OK, true);
  }

  @GetMapping(Routes.PARENT_QUALITY)
  public ResponseEntity<Object> quality(HttpServletRequest request, @RequestParam(name = Fields.CHILD_ID, required = false) String childId) {
    Auth.User user = Requests.requireUser(request);
    if (user.childId() != null) throw new HttpError(ApiError.PARENT_ONLY);
    schema.ensure();
    String child = childOf(user, childId);
    if (!subscriptions.allowanceOf((int) user.id()).progress()) throw new HttpError(ApiError.PLAN_REQUIRED);
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(Json.map(Fields.ROWS, activity.qualityOf((int) user.id(), child)));
  }
}
