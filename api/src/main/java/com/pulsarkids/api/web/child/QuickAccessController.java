package com.pulsarkids.api.web.child;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.ApiController;

import com.pulsarkids.api.model.HttpError;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.core.marketing.Marketing;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.child.QuickAudience;
import com.pulsarkids.api.model.child.QuickChoice;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.account.AccountService;
import com.pulsarkids.api.service.child.QuickAccessService;
import com.pulsarkids.api.service.schema.SchemaService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Quick access, per device (`game/src/core/app/quickAccess.ts`):
 *
 *   GET /api/quick-access?device=<id>&audience=kid|parent[&childId=…] → { choice: 'added' | 'declined' | null }
 *   PUT /api/quick-access { device, audience, childId?, choice }       → { choice }
 *
 * A child's session speaks only of its own game. A parent's speaks of the
 * cabinet, or of the game of one of the account's own children — a child's id
 * is made by the browser and proves nothing, so the owner is checked.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.QUICK_ACCESS)
public class QuickAccessController extends ApiController {
  /** The device's id, as `crypto.randomUUID()` makes it (or anything as plain). */
  private static final Pattern DEVICE_ID = Pattern.compile("^[A-Za-z0-9-]{8,64}$");

  private final QuickAccessService quick;
  private final AccountService accounts;
  private final SchemaService schema;

  @GetMapping
  public ResponseEntity<Object> read(
      HttpServletRequest request,
      @RequestParam(name = Fields.DEVICE, required = false) String device,
      @RequestParam(name = Fields.AUDIENCE, required = false) String audience,
      @RequestParam(name = Fields.CHILD_ID, required = false) String childId) {
    QuickAccessService.Target target = target(request, device, Wire.of(QuickAudience.class, audience), childId);
    QuickChoice choice = quick.choiceOf(target);
    return ok(Fields.CHOICE, choice == null ? null : choice.wire());
  }

  @PutMapping
  public ResponseEntity<Object> write(HttpServletRequest request, @RequestBody JsonNode body) {
    QuickChoice choice = Wire.of(QuickChoice.class, body.get(Fields.CHOICE));
    if (choice == null) throw new HttpError(ApiError.INVALID_REQUEST);
    QuickAccessService.Target target = target(
        request,
        body.path(Fields.DEVICE).asText(null),
        Wire.of(QuickAudience.class, body.get(Fields.AUDIENCE)),
        body.path(Fields.CHILD_ID).asText(null));
    quick.choose(target, choice, Marketing.deviceOf(Requests.userAgent(request)));
    return ok(Fields.CHOICE, choice.wire());
  }

  private QuickAccessService.Target target(HttpServletRequest request, String deviceId, QuickAudience audience, String childId) {
    Auth.User user = Requests.requireUser(request);
    if (deviceId == null || !DEVICE_ID.matcher(deviceId).matches() || audience == null) throw new HttpError(ApiError.INVALID_REQUEST);
    int parentId = (int) user.id();
    schema.ensure();
    if (user.childId() != null) {
      // A child: its own game, whatever the request names.
      if (audience != QuickAudience.KID) throw new HttpError(ApiError.INVALID_TOKEN);
      return new QuickAccessService.Target(parentId, audience, user.childId(), deviceId);
    }
    if (audience == QuickAudience.PARENT) return new QuickAccessService.Target(parentId, audience, null, deviceId);
    if (childId == null || childId.isBlank() || !accounts.ownsChild(parentId, childId)) throw new HttpError(ApiError.CHILD_NOT_FOUND);
    return new QuickAccessService.Target(parentId, audience, childId, deviceId);
  }
}
