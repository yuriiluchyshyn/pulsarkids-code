package com.pulsarkids.api.mail.web;

import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.core.WebhookToken;
import com.pulsarkids.api.mail.service.inbox.MailInbox;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.model.HttpError;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Brevo Inbound's webhook of received letters → POST /api/mail/inbound?token=… (`BREVO_WEBHOOK_TOKEN`; without it
 * 400 `invalid_signature`). Brevo sends the letters themselves (`items`); they are kept in the journal (`MailInbox`).
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(MailRoutes.INBOUND)
public class MailInboundController extends ApiController {
  private static final String TOKEN = "token";
  private static final String KEPT = "kept";

  private final MailInbox inbox;

  @PostMapping
  public ResponseEntity<Object> receive(@RequestParam(name = TOKEN, required = false) String token, @RequestBody(required = false) String body) {
    if (!WebhookToken.valid(token)) throw new HttpError(ApiError.INVALID_SIGNATURE);
    return ok(KEPT, inbox.take(body == null || body.isBlank() ? Json.object() : Json.parse(body)));
  }
}
