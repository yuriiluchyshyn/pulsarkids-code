package com.pulsarkids.api.mail.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.model.MailAction;
import com.pulsarkids.api.mail.service.DigestService;
import com.pulsarkids.api.mail.service.MailInbox;
import com.pulsarkids.api.mail.service.MailOutbox;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.http.Requests;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin: «📬 Пошта» — the conversations and the outbox →
 *   GET  /api/admin/mail                              → { sending, dailyLimit, from, receiving, counts: { pending, sent, failed, skipped }, letters: [...] }  the outbox
 *   GET  /api/admin/mail?part=threads                 → { threads: [{ address, parentId, subject, lastAt, out, in, unread, lastDirection }], unread }
 *   GET  /api/admin/mail?address=a@b.c                → { conversation: [{ id, direction, kind, ours, subject, text, html, attachments, status, error, readAt, createdAt }] }
 *   POST /api/admin/mail { action: "answer", address, subject?, text } → { queued: true }  sent from hello@ at once
 *   POST /api/admin/mail { action: "read", address }  → { queued: false }  the conversation's received letters marked read
 *   POST /api/admin/mail { action: "preview", parentId } → { queued }  an account's digest as it would be now, to the owner's mailbox
 *   POST /api/admin/mail { action: "retry", id }         → { queued }  a failed letter back into the queue
 * Requires `x-admin-key`.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(MailRoutes.ADMIN_MAIL)
public class AdminMailController extends ApiController {
  private final MailOutbox outbox;
  private final DigestService digests;
  private final MailInbox inbox;
  private final HttpServletRequest request;

  private static final String THREADS = "threads";

  @GetMapping
  public ResponseEntity<Object> read(@RequestParam(name = MailFields.PART, required = false) String part, @RequestParam(name = MailFields.ADDRESS, required = false) String address) {
    Requests.requireAdmin(request);
    if (address != null) return ok(MailFields.LETTERS_OF, inbox.conversation(address));
    if (THREADS.equals(part)) return ok(inbox.threads());
    return ok(outbox.overview());
  }

  @PostMapping
  public ResponseEntity<Object> act(@RequestBody(required = false) JsonNode body) {
    Requests.requireAdmin(request);
    MailAction action = Wire.of(MailAction.class, Json.at(body, MailFields.ACTION));
    if (action == null) throw new HttpError(ApiError.INVALID_REQUEST);
    return switch (action) {
      case PREVIEW -> {
        JsonNode parent = Json.at(body, MailFields.PARENT_ID);
        if (!Json.isInt(parent)) throw new HttpError(ApiError.INVALID_ID);
        yield ok(MailFields.QUEUED, digests.preview((int) Json.intOf(parent)));
      }
      case ANSWER -> {
        try {
          inbox.answer(Json.text(Json.at(body, MailFields.ADDRESS)), Json.text(Json.at(body, MailFields.SUBJECT)), Json.text(Json.at(body, MailFields.TEXT)));
        } catch (IllegalArgumentException err) {
          throw new HttpError(ApiError.INVALID_REQUEST);
        } catch (IllegalStateException err) {
          throw new HttpError(ApiError.MAIL_FAILED);
        }
        yield ok(MailFields.QUEUED, true);
      }
      case READ -> {
        inbox.markRead(Json.text(Json.at(body, MailFields.ADDRESS)));
        yield ok(MailFields.QUEUED, false);
      }
      case RETRY -> {
        JsonNode id = Json.at(body, MailFields.ID);
        if (!Json.isInt(id)) throw new HttpError(ApiError.INVALID_ID);
        yield ok(MailFields.QUEUED, outbox.retry(Json.intOf(id)));
      }
    };
  }
}
