package com.pulsarkids.api.mail.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.core.WebhookToken;
import com.pulsarkids.api.mail.service.brevo.BrevoSync;
import com.pulsarkids.api.mail.service.inbox.MailInbox;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.HttpError;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Brevo's webhook → POST /api/mail/brevo?token=… (`BREVO_WEBHOOK_TOKEN`; a wrong or missing token answers 400
 * `invalid_signature`). An unsubscribe switches the family's advice and news off (`BrevoSync.unsubscribed`); a letter
 * given back (hard bounce, blocked, invalid address) is marked «not sent» in the journal (`MailInbox.gaveBack`).
 * Anything else is answered and ignored, so Brevo does not retry it.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(MailRoutes.BREVO)
public class BrevoWebhookController extends ApiController {
  private static final String TOKEN = "token";
  private static final String EVENT = "event";
  private static final String EMAIL = "email";
  private static final String CHANGED = "changed";
  /** Brevo names it so in marketing webhooks and in transactional ones. */
  private static final Set<String> UNSUBSCRIBE = Set.of("unsubscribe", "unsubscribed");
  /** Brevo's events of a letter that did not reach the family. */
  private static final Set<String> GIVEN_BACK = Set.of("hard_bounce", "blocked", "invalid_email", "error");
  private static final String MESSAGE_ID = "message-id";

  private final BrevoSync brevo;
  private final MailInbox inbox;

  @PostMapping
  public ResponseEntity<Object> receive(@RequestParam(name = TOKEN, required = false) String token, @RequestBody(required = false) String body) {
    if (!WebhookToken.valid(token)) throw new HttpError(ApiError.INVALID_SIGNATURE);
    JsonNode event = body == null || body.isBlank() ? Json.object() : Json.parse(body);
    String kind = Json.text(Json.at(event, EVENT));
    boolean changed = UNSUBSCRIBE.contains(kind) ? brevo.unsubscribed(Json.text(Json.at(event, EMAIL)))
        : GIVEN_BACK.contains(kind) && inbox.gaveBack(Json.text(Json.at(event, MESSAGE_ID)), Json.text(Json.at(event, EMAIL)), kind);
    return ok(CHANGED, changed);
  }
}
