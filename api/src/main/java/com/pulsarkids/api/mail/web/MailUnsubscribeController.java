package com.pulsarkids.api.mail.web;

import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.core.MailTokens;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.service.subscriptions.MailSubscriptions;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.model.HttpError;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The one-click unsubscribe of a letter's `List-Unsubscribe` header (RFC 8058) →
 *   POST /api/mail/unsubscribe?t=TOKEN&kind=digest|marketing   (body `List-Unsubscribe=One-Click`, not read)
 *   POST /api/mail/unsubscribe?e=ADDRESS&s=SIGNATURE         an address that is no account: no more letters to it
 * Mail clients call it with no session and no page; it switches that kind of letter off. A person who clicks
 * «unsubscribe» in a letter lands on the cabinet's page of the switches instead (`/parent/mail?t=…`).
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(MailRoutes.UNSUBSCRIBE)
public class MailUnsubscribeController extends ApiController {
  private final MailSubscriptions subscriptions;

  @PostMapping
  public ResponseEntity<Object> unsubscribe(@RequestParam(name = MailFields.TOKEN, required = false) String token, @RequestParam(name = MailFields.KIND, required = false) String kind,
      @RequestParam(name = MailFields.ADDRESS_PARAM, required = false) String address, @RequestParam(name = MailFields.SIGNATURE, required = false) String signature) {
    // An address that is no account (an invited family): `?e=<address>&s=<signature>` stops every letter to it.
    if (address != null) {
      if (!MailTokens.verifyAddress(address.strip(), signature)) throw new HttpError(ApiError.INVALID_TOKEN);
      subscriptions.suppress(address);
      return ok(MailFields.STOPPED, true);
    }
    Long id = MailTokens.verify(token == null ? null : token.strip());
    if (id == null) throw new HttpError(ApiError.INVALID_TOKEN);
    if (!subscriptions.unsubscribe(id, Wire.of(MailKind.class, kind))) throw new HttpError(ApiError.ACCOUNT_NOT_FOUND);
    return ok(MailFields.KIND, kind);
  }

  /** Brevo, which keeps the switches, is off or out of reach (logged by `MailSwitches`). */
  @org.springframework.web.bind.annotation.ExceptionHandler(com.pulsarkids.api.mail.service.subscriptions.MailSwitches.Unavailable.class)
  public ResponseEntity<Object> unavailable(com.pulsarkids.api.mail.service.subscriptions.MailSwitches.Unavailable err) {
    return refuse(ApiError.SUBSCRIPTIONS_UNAVAILABLE);
  }
}
