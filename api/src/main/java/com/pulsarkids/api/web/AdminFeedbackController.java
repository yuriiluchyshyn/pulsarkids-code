package com.pulsarkids.api.web;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.ApiController;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.FeedbackRules;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Mail;
import com.pulsarkids.api.data.entity.Feedback;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.FeedbackStatus;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.FeedbackService;
import com.pulsarkids.api.service.SchemaService;
import com.pulsarkids.api.site.service.SiteLetterService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The owner's side of the letters from the site (`x-admin-key`; the page is `/admin/feedback`):
 *
 *   GET    /api/admin/feedback                     every letter with its replies
 *   PUT    /api/admin/feedback  { id, reply }      answer by email
 *   PUT    /api/admin/feedback  { id, status }     new | answered | done
 *   PUT    /api/admin/feedback  { id, resend }     forward to the mailbox once more
 *   DELETE /api/admin/feedback?id=…
 *
 * The letters come in through the site's API (`website/`, `POST /api/site/letters`).
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.ADMIN_FEEDBACK)
public class AdminFeedbackController extends ApiController {
  private final FeedbackService feedback;
  private final SiteLetterService letters;
  private final SchemaService schema;

  private ResponseEntity<Object> page() {
    return ok(Fields.LETTERS, feedback.list(), Fields.MAIL_READY, Mail.ready());
  }

  @GetMapping
  public ResponseEntity<Object> list(HttpServletRequest request) {
    Requests.requireAdmin(request);
    schema.ensure();
    return page();
  }

  @DeleteMapping
  public ResponseEntity<Object> delete(HttpServletRequest request, @RequestParam(name = Fields.ID, required = false) String rawId) {
    Requests.requireAdmin(request);
    schema.ensure();
    double id = Json.number(rawId);
    if (rawId == null || Double.isNaN(id) || id != Math.rint(id) || !feedback.delete((int) id)) return refuse(ApiError.NOT_FOUND);
    return page();
  }

  /** The owner answers a letter, files it away or sends it to the mailbox again. */
  @PutMapping
  public ResponseEntity<Object> manage(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Requests.requireAdmin(request);
    schema.ensure();
    JsonNode id = Json.at(body, Fields.ID);
    Feedback letter = Json.isInt(id) ? feedback.get((int) Json.intOf(id)) : null;
    if (letter == null) return refuse(ApiError.NOT_FOUND);

    String reply = Json.text(Json.at(body, Fields.REPLY));
    FeedbackStatus status = Wire.of(FeedbackStatus.class, Json.at(body, Fields.STATUS));
    if (reply != null) {
      String text = reply.strip();
      if (text.isEmpty() || text.length() > FeedbackRules.MAX_MESSAGE) return refuse(ApiError.INVALID_REPLY);
      if (letter.getEmail() == null || letter.getEmail().isEmpty()) return refuse(ApiError.NO_REPLY_ADDRESS);
      try {
        letters.mailReply(letter, text);
      } catch (Exception err) {
        return mailFailed(String.valueOf(err.getMessage()));
      }
      feedback.addReply(letter.getId(), text, true);
    } else if (Json.truthy(Json.at(body, Fields.RESEND))) {
      if (!letters.deliver(letter, Requests.host(request))) {
        Feedback failed = feedback.get(letter.getId());
        return mailFailed(failed == null || failed.getMailError() == null ? "" : failed.getMailError());
      }
    } else if (status != null) {
      feedback.setStatus(letter.getId(), status);
    } else {
      return refuse(ApiError.INVALID_REQUEST);
    }
    return page();
  }

  /** The email did not go out: the refusal, with the mail service's own reason. */
  private ResponseEntity<Object> mailFailed(String detail) {
    Map<String, Object> body = refusal(ApiError.MAIL_FAILED);
    body.put(Fields.DETAIL, detail);
    return ResponseEntity.status(ApiError.MAIL_FAILED.getStatus()).body(body);
  }
}
