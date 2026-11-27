package com.pulsarkids.api.referral.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Auth;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.referral.ReferralFields;
import com.pulsarkids.api.referral.ReferralRoutes;
import com.pulsarkids.api.referral.model.ReferralChannel;
import com.pulsarkids.api.referral.service.ReferralService;
import com.pulsarkids.api.service.AccountService;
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
 * A child's «Подарунки друзів» →
 *   GET  /api/v1/play/referrals[?childId=]   → { gifts: [{ planet, slot, state: invite_sent|ready|placed, recipientName }] }  (a gift not listed is locked)
 *   POST /api/v1/play/referrals/send  { childId?, planet, slot, channel, recipientName?, recipientCall?, recipientEmail?, giftName, lang } → { token, url }
 *   POST /api/v1/play/referrals/claim { childId?, planet, slot } → { gifts }
 * A child's session acts on its own profile; a parent's names one of the account's children (`childId`).
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(ReferralRoutes.PLAY)
public class PlayReferralsController extends ApiController {
  private final ReferralService referrals;
  private final AccountService accounts;
  private final HttpServletRequest request;

  private record Who(long parentId, String childId) {}

  private Who who(String named) {
    Auth.User user = Requests.requireUser(request);
    accounts.requireEnabled((int) user.id());
    String childId = user.childId() != null ? user.childId() : named;
    if (childId == null || childId.isBlank() || !accounts.ownsChild((int) user.id(), childId)) throw new HttpError(ApiError.CHILD_NOT_FOUND);
    return new Who(user.id(), childId);
  }

  private static int number(JsonNode body, String field) {
    JsonNode n = Json.at(body, field);
    return Json.isInt(n) ? (int) Json.intOf(n) : -1;
  }

  @GetMapping
  public ResponseEntity<Object> gifts(@RequestParam(name = ReferralFields.CHILD_ID, required = false) String childId) {
    return ok(referrals.gifts(who(childId).childId()));
  }

  @PostMapping(ReferralRoutes.SEND)
  public ResponseEntity<Object> send(@RequestBody(required = false) JsonNode body) {
    Who who = who(Json.text(Json.at(body, ReferralFields.CHILD_ID)));
    Lang lang = Wire.of(Lang.class, Json.at(body, ReferralFields.LANG), messages.lang());
    ReferralService.Sent sent = referrals.send((int) who.parentId(), who.childId(), number(body, ReferralFields.PLANET), number(body, ReferralFields.SLOT),
        Wire.of(ReferralChannel.class, Json.at(body, ReferralFields.CHANNEL)), Json.text(Json.at(body, ReferralFields.RECIPIENT_NAME)),
        Json.text(Json.at(body, ReferralFields.RECIPIENT_CALL)),
        Json.text(Json.at(body, ReferralFields.RECIPIENT_EMAIL)), Json.text(Json.at(body, ReferralFields.GIFT_NAME)), lang);
    return ok(ReferralFields.TOKEN, sent.token(), ReferralFields.URL, sent.url());
  }

  @PostMapping(ReferralRoutes.CLAIM)
  public ResponseEntity<Object> claim(@RequestBody(required = false) JsonNode body) {
    Who who = who(Json.text(Json.at(body, ReferralFields.CHILD_ID)));
    referrals.claim(who.childId(), number(body, ReferralFields.PLANET), number(body, ReferralFields.SLOT));
    return ok(referrals.gifts(who.childId()));
  }
}
