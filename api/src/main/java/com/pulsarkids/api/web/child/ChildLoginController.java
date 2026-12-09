package com.pulsarkids.api.web.child;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.ApiController;

import com.pulsarkids.api.model.HttpError;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.data.child.Child;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.account.AccountService;
import com.pulsarkids.api.service.child.ChildLoginService;
import com.pulsarkids.api.service.schema.SchemaService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Child login → POST /api/auth/child-login
 *
 * Three ways in, all answering with a child token + childId:
 *
 *  - the child's own: body `{ identifier, pin }` — the unique nickname (or email) and the parent-set code; a child
 *    with no code does not get in this way;
 *  - the parent's: a PARENT session token in `Authorization` and body `{ childId }` — the cabinet's «Відкрити гру»
 *    opens one of the account's own children without the nick and the code;
 *  - «Хто грає?»: any session of the family and `{ childId, pin }` — the code of that profile, where it has one.
 *
 * GET /api/auth/child-login/players → the profiles of «Хто грає?» (`{ players: [{ id, name, nickname, gender, themeId, hasPin }] }`).
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.AUTH_CHILD_LOGIN)
public class ChildLoginController extends ApiController {
  private final AccountService accounts;
  private final ChildLoginService logins;
  private final SchemaService schema;

  @Override
  protected ApiError failure() {
    return ApiError.LOGIN_FAILED;
  }

  private static ResponseEntity<Object> session(long parentId, String childId) {
    return ok(Fields.TOKEN, Auth.signChildToken(parentId, childId), Fields.CHILD_ID, childId, Fields.USER, Json.map(Fields.ID, parentId));
  }

  @PostMapping
  public ResponseEntity<Object> login(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    String address = Requests.clientIp(request);
    String pin = Json.text(Json.at(body, Fields.PIN));
    JsonNode childId = Json.at(body, Fields.CHILD_ID);
    if (!childId.isMissingNode()) {
      Auth.User user = Requests.requireUser(request);
      if (!childId.isTextual() || childId.textValue().isEmpty()) throw new HttpError(ApiError.INVALID_CHILD_PROFILE_ID);
      schema.ensure();
      int parentId = (int) user.id();
      // The parent's own «Відкрити гру» asks for no code; a child's session, and a code typed on «Хто грає?», does.
      if (user.childId() == null && pin == null) {
        if (!accounts.ownsChild(parentId, childId.textValue())) throw new HttpError(ApiError.CHILD_NOT_FOUND);
      } else {
        logins.ofFamily(parentId, childId.textValue(), pin, address);
      }
      accounts.requireEnabled(parentId);
      return session(parentId, childId.textValue());
    }

    String identifier = Json.text(Json.at(body, Fields.IDENTIFIER));
    if (identifier == null || identifier.strip().isEmpty() || pin == null) throw new HttpError(ApiError.INVALID_CREDENTIALS);
    schema.ensure();
    Child child = logins.byNickname(identifier, pin, address);
    // A child of an account the owner switched off does not get in either.
    accounts.requireEnabled(child.getParentId());
    return session(child.getParentId(), child.getId());
  }

  /** «Хто грає?»: the family's profiles, for a session of the family. */
  @GetMapping(Routes.PLAYERS)
  public ResponseEntity<Object> players(HttpServletRequest request) {
    Auth.User user = Requests.requireUser(request);
    schema.ensure();
    accounts.requireEnabled((int) user.id());
    return ok(Fields.PLAYERS, accounts.players((int) user.id()));
  }
}
