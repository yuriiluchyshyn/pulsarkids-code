package com.pulsarkids.api.mail.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Env;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Vars;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.service.BrevoSync;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.HttpError;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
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
 * `invalid_signature`). Of what Brevo tells, only an unsubscribe changes anything here: the family's advice and news
 * are switched off (`BrevoSync.unsubscribed`). Anything else is answered and ignored, so Brevo does not retry it.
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

  private final BrevoSync brevo;

  @PostMapping
  public ResponseEntity<Object> receive(@RequestParam(name = TOKEN, required = false) String token, @RequestBody(required = false) String body) {
    String secret = Env.get(Vars.BREVO_WEBHOOK_TOKEN, "");
    boolean known = !secret.isBlank() && token != null
        && MessageDigest.isEqual(secret.getBytes(StandardCharsets.UTF_8), token.getBytes(StandardCharsets.UTF_8));
    if (!known) throw new HttpError(ApiError.INVALID_SIGNATURE);
    JsonNode event = body == null || body.isBlank() ? Json.object() : Json.parse(body);
    boolean changed = UNSUBSCRIBE.contains(Json.text(Json.at(event, EVENT))) && brevo.unsubscribed(Json.text(Json.at(event, EMAIL)));
    return ok(CHANGED, changed);
  }
}
