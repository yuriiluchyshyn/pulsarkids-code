package com.pulsarkids.api.web.child;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.ApiController;

import com.pulsarkids.api.model.HttpError;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.account.AccountService;
import com.pulsarkids.api.service.child.GameSessionService;
import com.pulsarkids.api.service.schema.SchemaService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * One game of a child at a time, and «Вийти на всіх пристроях» (`GameSessionService`,
 * docs/specs/features/one-game-session.feature).
 *
 *   POST /api/game-session           { sessionId, childId } — take or keep the child's game for this tab;
 *                                    409 `game_busy` while another tab holds it
 *   POST /api/game-session/release   { sessionId, childId } — let it go
 *   POST /api/auth/logout-child      a parent's session, { childId }: that child's games end on every device
 *   POST /api/auth/logout-all        a parent's session: every session of the family ends, but this one —
 *                                    answered with this device's new token
 *
 * A child's session names itself only («Хто грає?» gives the other child a session of its own); another child, of
 * the family or not, is 400 `invalid_child_profile_id`.
 */
@RestController
@RequiredArgsConstructor
public class GameSessionController extends ApiController {
  private final GameSessionService games;
  private final AccountService accounts;
  private final SchemaService schema;

  /** The child and the tab a request names; refused when the child is not the account's or the tab says nothing. */
  private record Seat(String childId, String sessionId) {}

  private Seat seatOf(Auth.User user, JsonNode body) {
    String sessionId = Json.text(Json.at(body, Fields.SESSION_ID));
    if (sessionId == null || sessionId.isBlank() || sessionId.length() > 100) throw new HttpError(ApiError.INVALID_REQUEST);
    String childId = Json.text(Json.at(body, Fields.CHILD_ID));
    if (childId == null) childId = user.childId();
    if (!games.mayPlay(user, childId)) throw new HttpError(ApiError.INVALID_CHILD_PROFILE_ID);
    return new Seat(childId, sessionId);
  }

  @PostMapping(Routes.GAME_SESSION)
  public ResponseEntity<Object> claim(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = Requests.requireUser(request);
    schema.ensure();
    accounts.requireEnabled((int) user.id());
    Seat seat = seatOf(user, body);
    if (!games.claim(seat.childId(), seat.sessionId())) throw new HttpError(ApiError.GAME_BUSY);
    return ok(Fields.OK, true, Fields.QUIET_SECONDS, GameSessionService.QUIET_SECONDS);
  }

  @PostMapping(Routes.GAME_SESSION + Routes.RELEASE)
  public ResponseEntity<Object> release(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = Requests.requireUser(request);
    schema.ensure();
    Seat seat = seatOf(user, body);
    games.release(seat.childId(), seat.sessionId());
    return ok(Fields.OK, true);
  }

  /** A parent's session: one child's games end everywhere (`{ childId }`); the cabinet stays signed in. */
  @PostMapping(Routes.AUTH_LOGOUT_CHILD)
  public ResponseEntity<Object> logoutChild(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = Requests.requireUser(request);
    if (user.childId() != null) throw new HttpError(ApiError.PARENT_ONLY);
    schema.ensure();
    String childId = Json.text(Json.at(body, Fields.CHILD_ID));
    if (!games.isOwn((int) user.id(), childId)) throw new HttpError(ApiError.INVALID_CHILD_PROFILE_ID);
    games.endChildSessions((int) user.id(), childId);
    return ok(Fields.OK, true);
  }

  @PostMapping(Routes.AUTH_LOGOUT_ALL)
  public ResponseEntity<Object> logoutAll(HttpServletRequest request) {
    Auth.User user = Requests.requireUser(request);
    if (user.childId() != null) throw new HttpError(ApiError.PARENT_ONLY);
    schema.ensure();
    games.endAllSessions((int) user.id());
    return ok(Fields.OK, true, Fields.TOKEN, Auth.signToken(user.id(), user.email()));
  }
}
