package com.pulsarkids.api.web.account;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.ApiController;

import com.pulsarkids.api.model.HttpError;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.account.ErasureStep;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.account.AccountErasureService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The admin page's wizard of deleting an account (`x-admin-key`):
 *
 * <pre>
 *   GET  /api/admin/erasure?id=…                            → { email, steps: [{ step, status, items, count, error }] }
 *   POST /api/admin/erasure { parentId, step, force? }      → { step: { … }, gone }   one step taken, then read again
 * </pre>
 *
 * A step that failed is answered 200 with `status: failed` and the service's own words in `error`, so the page shows
 * why and offers the step again. 404 — the account is gone.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.ADMIN_ERASURE)
public class AdminErasureController extends ApiController {
  private final AccountErasureService erasure;

  @GetMapping
  public ResponseEntity<Object> plan(HttpServletRequest request, @RequestParam(name = Fields.ID, required = false) String id) {
    Requests.requireAdmin(request);
    Integer parentId = whole(id);
    if (parentId == null) throw new HttpError(ApiError.INVALID_PARENT_ID);
    String email = erasure.emailOf(parentId);
    List<AccountErasureService.StepView> steps = email == null ? null : erasure.plan(parentId);
    if (steps == null) throw new HttpError(ApiError.PARENT_NOT_FOUND);
    return ok(Fields.EMAIL, email, Fields.STEPS, steps.stream().map(AccountErasureService.StepView::view).toList());
  }

  @PostMapping
  public ResponseEntity<Object> run(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Requests.requireAdmin(request);
    JsonNode parentId = Json.at(body, Fields.PARENT_ID);
    if (!Json.isInt(parentId)) throw new HttpError(ApiError.INVALID_PARENT_ID);
    ErasureStep step = Wire.of(ErasureStep.class, Json.at(body, Fields.STEP));
    if (step == null) throw new HttpError(ApiError.INVALID_STEP);
    boolean force = Json.at(body, Fields.FORCE).asBoolean(false);
    AccountErasureService.StepView done = erasure.run((int) Json.intOf(parentId), step, force);
    if (done == null) throw new HttpError(ApiError.PARENT_NOT_FOUND);
    return ok(Fields.STEP, done.view(), Fields.GONE, step == ErasureStep.ACCOUNT && done.error() == null);
  }

  private static Integer whole(String raw) {
    if (raw == null || !raw.strip().matches("\\d{1,9}")) return null;
    return Integer.valueOf(raw.strip());
  }
}
