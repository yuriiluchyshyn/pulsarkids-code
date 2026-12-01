package com.pulsarkids.api.mail.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.model.EngagementAction;
import com.pulsarkids.api.mail.model.EngagementStep;
import com.pulsarkids.api.mail.model.Mailing;
import com.pulsarkids.api.mail.service.EngagementService;
import com.pulsarkids.api.mail.service.MailingsService;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Wire;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Instant;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The mailings and the engagement programme, for the owner (`x-admin-key`):
 *
 *   GET  /api/admin/mailings                                        → { mailings: [{ id, subscribed, total, enabled, soon }] }
 *   GET  /api/admin/mailings?id=digest&who=&subscribed=&page=1      → { rows, total, page, pageSize }
 *   GET  /api/admin/engagement                                      → { enabled, since, euDiscounts }   the programme for everyone
 *   PUT  /api/admin/engagement { enabled?, euDiscounts? }                          → the same
 *   GET  /api/admin/engagement?parentId=7                           → the account's timeline
 *   POST /api/admin/engagement { parentId, action, step? }          → the timeline after it; 409 `engagement_blocked`, 502 `mail_failed`
 */
@RestController
@RequiredArgsConstructor
public class AdminMailingsController extends ApiController {
  private final MailingsService mailings;
  private final EngagementService engagement;
  private final HttpServletRequest request;

  @GetMapping(MailRoutes.ADMIN_MAILINGS)
  public ResponseEntity<Object> mailings(@RequestParam(name = MailFields.ID, required = false) String id, @RequestParam(name = MailFields.WHO, required = false) String who,
      @RequestParam(name = MailFields.SUBSCRIBED, required = false) Boolean subscribed, @RequestParam(name = Fields.PAGE, defaultValue = "1") int page) {
    Requests.requireAdmin(request);
    if (id == null) return ok(MailFields.MAILINGS, mailings.all());
    Mailing mailing = Wire.of(Mailing.class, id);
    if (mailing == null) throw new HttpError(ApiError.NOT_FOUND);
    return ok(mailings.accounts(mailing, who, subscribed, Math.max(1, page)));
  }

  private static Map<String, Object> view(Engagement.Programme programme) {
    return Json.map(Fields.ENABLED, programme.on(), MailFields.SINCE, Json.iso(programme.since()), MailFields.EU_DISCOUNTS, programme.euDiscounts());
  }

  @GetMapping(MailRoutes.ADMIN_ENGAGEMENT)
  public ResponseEntity<Object> engagement(@RequestParam(name = MailFields.PARENT_ID, required = false) Integer parentId) {
    Requests.requireAdmin(request);
    return ok(parentId == null ? view(engagement.programme()) : engagement.timeline(parentId, Instant.now()));
  }

  @PutMapping(MailRoutes.ADMIN_ENGAGEMENT)
  public ResponseEntity<Object> switchTo(@RequestBody(required = false) JsonNode body) {
    Requests.requireAdmin(request);
    JsonNode on = Json.at(body, Fields.ENABLED);
    JsonNode eu = Json.at(body, MailFields.EU_DISCOUNTS);
    if (!on.isBoolean() && !eu.isBoolean()) throw new HttpError(ApiError.INVALID_REQUEST);
    if (eu.isBoolean()) engagement.discountsInEu(eu.booleanValue());
    if (on.isBoolean()) engagement.switchTo(on.booleanValue(), Instant.now());
    return ok(view(engagement.programme()));
  }

  @PostMapping(MailRoutes.ADMIN_ENGAGEMENT)
  public ResponseEntity<Object> act(@RequestBody(required = false) JsonNode body) {
    Requests.requireAdmin(request);
    JsonNode parent = Json.at(body, MailFields.PARENT_ID);
    EngagementAction action = Wire.of(EngagementAction.class, Json.at(body, MailFields.ACTION));
    if (!Json.isInt(parent) || action == null) throw new HttpError(ApiError.INVALID_REQUEST);
    return ok(engagement.act((int) Json.intOf(parent), action, Wire.of(EngagementStep.class, Json.at(body, MailFields.STEP)), Instant.now()));
  }
}
