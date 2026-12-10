package com.pulsarkids.api.promo.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.billing.PromoReward;
import com.pulsarkids.api.promo.PromoFields;
import com.pulsarkids.api.promo.PromoRoutes;
import com.pulsarkids.api.core.billing.subscription.CodeView;
import com.pulsarkids.api.service.billing.subscription.promo.PromoCodeService;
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
 * A partner's code is a promotion code of Stripe (made there alone — the owner, 2026-11-24).
 *
 * Public: can this code be taken now? → GET /api/promo?code=OLENA_FREE → { code, valid, reward }
 * The parents' sign-in page asks it to show its banner («✨ partner's invitation…»). It says nothing else of the code
 * (not who it is for, nor how many have taken it — that is Stripe's count).
 *
 * A parent's session: take a code typed in the cabinet → POST /api/promo { code } → { promo: reward | null }
 * (null — Stripe has no such usable code). 403 `parent_only` for a child's session.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(PromoRoutes.CHECK)
public class PromoController extends ApiController {
  private final PromoCodeService promoCodes;
  private final HttpServletRequest request;

  @GetMapping
  public ResponseEntity<Object> check(@RequestParam(name = PromoFields.CODE, required = false) String code) {
    CodeView found = promoCodes.codeView(code);
    return ok(PromoFields.CODE, found == null ? null : found.code(), PromoFields.VALID, found != null, PromoFields.REWARD, found == null ? null : found.reward().wire());
  }

  @PostMapping
  public ResponseEntity<Object> take(@RequestBody(required = false) JsonNode body) {
    Auth.User user = Requests.requireUser(request);
    if (user.childId() != null) throw new HttpError(ApiError.PARENT_ONLY);
    PromoReward reward = promoCodes.takeCode((int) user.id(), user.email(), Json.text(Json.at(body, PromoFields.CODE)), Requests.country(request), messages.lang());
    return ok(PromoFields.PROMO, reward == null ? null : reward.wire());
  }
}
