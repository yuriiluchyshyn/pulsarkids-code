package com.pulsarkids.api.mail.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.service.notices.NoticeService;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/** The cabinet's bar of changes — a parent's session: GET /api/notices → { notices: [{ id, subject, text, right, url }] }, POST { id } — read. */
@RestController
@RequiredArgsConstructor
public class NoticesController extends ApiController {
  private final NoticeService notices;
  private final HttpServletRequest request;

  private int parent() {
    Auth.User user = Requests.requireUser(request);
    if (user.childId() != null) throw new HttpError(ApiError.PARENT_ONLY);
    return (int) user.id();
  }

  @GetMapping(MailRoutes.NOTICES)
  public ResponseEntity<Object> unread() {
    return ok(MailFields.NOTICES, notices.unread(parent(), messages.lang()));
  }

  @PostMapping(MailRoutes.NOTICES)
  public ResponseEntity<Object> read(@RequestBody(required = false) JsonNode body) {
    int parent = parent();
    String id = Json.text(Json.at(body, MailFields.ID));
    if (id == null) throw new HttpError(ApiError.INVALID_REQUEST);
    notices.read(parent, id, Instant.now());
    return ok(Fields.OK, true);
  }
}
