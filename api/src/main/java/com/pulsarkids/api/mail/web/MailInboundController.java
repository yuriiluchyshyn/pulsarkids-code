package com.pulsarkids.api.mail.web;

import com.pulsarkids.api.core.Env;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Vars;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.core.WebhookSignature;
import com.pulsarkids.api.mail.service.MailInbox;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.model.HttpError;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Resend's webhook of received letters → POST /api/mail/inbound (`email.received`).
 * Signed by Svix with `RESEND_INBOUND_SECRET` (`svix-id`, `svix-timestamp`, `svix-signature`); anything unsigned
 * answers 401 `invalid_signature`. The letter is read from Resend and kept in the journal (`MailInbox`).
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(MailRoutes.INBOUND)
public class MailInboundController extends ApiController {
  private static final String SVIX_ID = "svix-id";
  private static final String SVIX_TIMESTAMP = "svix-timestamp";
  private static final String SVIX_SIGNATURE = "svix-signature";
  private static final String KEPT = "kept";

  private final MailInbox inbox;
  private final HttpServletRequest request;

  @PostMapping
  public ResponseEntity<Object> receive(@RequestBody(required = false) String body) {
    String secret = Env.get(Vars.RESEND_INBOUND_SECRET, "");
    boolean signed = WebhookSignature.valid(secret, request.getHeader(SVIX_ID), request.getHeader(SVIX_TIMESTAMP), request.getHeader(SVIX_SIGNATURE),
        body, System.currentTimeMillis() / 1000);
    if (!signed) throw new HttpError(ApiError.INVALID_SIGNATURE);
    return ok(KEPT, inbox.take(Json.parse(body)));
  }
}
