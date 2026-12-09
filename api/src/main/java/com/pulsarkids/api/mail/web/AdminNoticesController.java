package com.pulsarkids.api.mail.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.model.NoticeKind;
import com.pulsarkids.api.mail.service.InactiveService;
import com.pulsarkids.api.mail.service.NoticeService;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.model.Wire;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.EnumMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Notices of changes, and the accounts nobody opens, for the owner (`x-admin-key`):
 *
 *   GET    /api/admin/notices                                            → { notices }
 *   GET    /api/admin/notices?id=                                        → { rows }   who was told
 *   POST   /api/admin/notices { kind, plan?, effective, text: {uk,en,pl} } → the draft; 400 `notice_too_late`
 *   PUT    /api/admin/notices { id }                                     → sent; 400 `notice_too_late`, 409 `notice_nobody`
 *   DELETE /api/admin/notices?id=                                        a draft is dropped
 *   GET    /api/admin/inactive                                           → { enabled, since, rows }
 *   PUT    /api/admin/inactive { enabled }                               → the same
 *   POST   /api/admin/inactive { parentId }                              the letter that did not arrive goes again → the same
 */
@RestController
@RequiredArgsConstructor
public class AdminNoticesController extends ApiController {
  private static final String EFFECTIVE = "effective";

  private final NoticeService notices;
  private final InactiveService inactive;
  private final HttpServletRequest request;

  @GetMapping(MailRoutes.ADMIN_NOTICES)
  public ResponseEntity<Object> list(@RequestParam(name = MailFields.ID, required = false) String id) {
    Requests.requireAdmin(request);
    return id == null ? ok(MailFields.NOTICES, notices.list()) : ok(MailFields.ROWS, notices.told(id));
  }

  @PostMapping(MailRoutes.ADMIN_NOTICES)
  public ResponseEntity<Object> create(@RequestBody(required = false) JsonNode body) {
    Requests.requireAdmin(request);
    LocalDate effective;
    try {
      effective = LocalDate.parse(String.valueOf(Json.text(Json.at(body, EFFECTIVE))));
    } catch (DateTimeParseException err) {
      throw new HttpError(ApiError.INVALID_REQUEST);
    }
    Map<Lang, String> text = new EnumMap<>(Lang.class);
    for (Lang lang : Lang.values()) text.put(lang, Json.at(Json.at(body, MailFields.TEXT), lang.wire()).asText("").strip());
    return ok(notices.create(Wire.of(NoticeKind.class, Json.at(body, MailFields.KIND)), Wire.of(PlanTier.class, Json.at(body, MailFields.PLAN)), effective, text, Instant.now()));
  }

  @PutMapping(MailRoutes.ADMIN_NOTICES)
  public ResponseEntity<Object> send(@RequestBody(required = false) JsonNode body) {
    Requests.requireAdmin(request);
    return ok(notices.send(String.valueOf(Json.text(Json.at(body, MailFields.ID))), Instant.now()));
  }

  @DeleteMapping(MailRoutes.ADMIN_NOTICES)
  public ResponseEntity<Object> drop(@RequestParam(name = MailFields.ID) String id) {
    Requests.requireAdmin(request);
    notices.drop(id);
    return ok(Fields.OK, true);
  }

  @GetMapping(MailRoutes.ADMIN_INACTIVE)
  public ResponseEntity<Object> inactive() {
    Requests.requireAdmin(request);
    return ok(inactive.overview(Instant.now()));
  }

  @PutMapping(MailRoutes.ADMIN_INACTIVE)
  public ResponseEntity<Object> switchTo(@RequestBody(required = false) JsonNode body) {
    Requests.requireAdmin(request);
    JsonNode on = Json.at(body, Fields.ENABLED);
    if (!on.isBoolean()) throw new HttpError(ApiError.INVALID_REQUEST);
    inactive.switchTo(on.booleanValue(), Instant.now());
    return ok(inactive.overview(Instant.now()));
  }

  @PostMapping(MailRoutes.ADMIN_INACTIVE)
  public ResponseEntity<Object> again(@RequestBody(required = false) JsonNode body) {
    Requests.requireAdmin(request);
    JsonNode parent = Json.at(body, MailFields.PARENT_ID);
    if (!Json.isInt(parent)) throw new HttpError(ApiError.INVALID_REQUEST);
    inactive.again((int) Json.intOf(parent), Instant.now());
    return ok(inactive.overview(Instant.now()));
  }
}
