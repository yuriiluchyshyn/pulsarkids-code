package com.pulsarkids.api.mail.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.core.MailTokens;
import com.pulsarkids.api.mail.service.subscriptions.MailSubscriptions;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.http.Requests;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * A parent's mail switches — the cabinet's «Розсилка» →
 *   GET /api/mail/subscriptions[?t=TOKEN]  → { email, digest, marketing, timeZone }
 *   PUT /api/mail/subscriptions[?t=TOKEN]  { digest?, marketing?, timeZone? } → the same
 * Either a parent's session, or the token of a letter's «unsubscribe» link (`MailTokens` — the address is then shown
 * masked: the link may have been forwarded). A child's session may only tell the time zone (the game does on load).
 * 401 `invalid_token` — neither; 403 `parent_only` — a child's session asking for the switches.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(MailRoutes.SUBSCRIPTIONS)
public class MailSubscriptionsController extends ApiController {
  private final MailSubscriptions subscriptions;
  private final HttpServletRequest request;

  /** Who asks: the account and whether by a letter's link; null `childId` — a parent (or the link). */
  private record Asker(long parentId, boolean byLink, boolean child) {}

  private Asker asker(String token) {
    if (token != null && !token.isBlank()) {
      Long id = MailTokens.verify(token.strip());
      if (id == null) throw new HttpError(ApiError.INVALID_TOKEN);
      return new Asker(id, true, false);
    }
    Auth.User user = Requests.requireUser(request);
    return new Asker(user.id(), false, user.childId() != null);
  }

  private static Boolean flag(JsonNode body, String field) {
    JsonNode value = Json.at(body, field);
    return value.isBoolean() ? value.booleanValue() : null;
  }

  @GetMapping
  public ResponseEntity<Object> read(@RequestParam(name = MailFields.TOKEN, required = false) String token) {
    Asker asker = asker(token);
    if (asker.child()) throw new HttpError(ApiError.PARENT_ONLY);
    Map<String, Object> view = subscriptions.read(asker.parentId(), asker.byLink());
    if (view == null) throw new HttpError(ApiError.ACCOUNT_NOT_FOUND);
    return ok(view);
  }

  @PutMapping
  public ResponseEntity<Object> update(@RequestParam(name = MailFields.TOKEN, required = false) String token, @RequestBody(required = false) JsonNode body) {
    Asker asker = asker(token);
    Boolean digest = asker.child() ? null : flag(body, MailFields.DIGEST);
    Boolean marketing = asker.child() ? null : flag(body, MailFields.MARKETING);
    Boolean offers = asker.child() ? null : flag(body, MailFields.OFFERS);
    Map<String, Object> view = subscriptions.update(asker.parentId(), digest, marketing, offers, asker.child() ? null : flag(body, MailFields.LOCKED_GAMES), Json.text(Json.at(body, MailFields.TIME_ZONE)), asker.byLink());
    if (view == null) throw new HttpError(ApiError.ACCOUNT_NOT_FOUND);
    if (asker.child()) return ok(MailFields.TIME_ZONE, view.get(MailFields.TIME_ZONE));
    return ok(view);
  }

  /** Brevo, which keeps the switches, is off or out of reach (logged by `MailSwitches`). */
  @org.springframework.web.bind.annotation.ExceptionHandler(com.pulsarkids.api.mail.service.subscriptions.MailSwitches.Unavailable.class)
  public ResponseEntity<Object> unavailable(com.pulsarkids.api.mail.service.subscriptions.MailSwitches.Unavailable err) {
    return refuse(ApiError.SUBSCRIPTIONS_UNAVAILABLE);
  }
}
