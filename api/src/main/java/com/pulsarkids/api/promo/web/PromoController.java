package com.pulsarkids.api.promo.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Auth;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.promo.PromoFields;
import com.pulsarkids.api.promo.model.PromoReward;
import com.pulsarkids.api.web.HttpError;
import com.pulsarkids.api.web.Requests;
import jakarta.servlet.http.HttpServletRequest;
import com.pulsarkids.api.promo.PromoRoutes;
import com.pulsarkids.api.promo.data.PromoCode;
import com.pulsarkids.api.promo.service.PromoService;
import com.pulsarkids.api.web.ApiController;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Public: can this promo code be taken now? → GET /api/promo?code=OLENA_VIP → { code, valid, reward }
 * The parents' sign-in page asks it to show its banner («✨ partner's invitation…»). It says nothing else of the
 * code (not who it is for, nor how many have taken it).
 *
 * A parent's session: take a code typed in the cabinet → POST /api/promo { code } → { promo: reward | null }
 * (null — the code cannot be taken, or the account has taken one already). 403 `parent_only` for a child's session.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(PromoRoutes.CHECK)
public class PromoController extends ApiController {
  private final PromoService promos;
  private final HttpServletRequest request;

  @GetMapping
  public ResponseEntity<Object> check(@RequestParam(name = PromoFields.CODE, required = false) String code) {
    Optional<PromoCode> found = promos.takeable(code);
    return ok(PromoFields.CODE, found.map(PromoCode::getCode).orElse(null), PromoFields.VALID, found.isPresent(), PromoFields.REWARD, found.map(PromoCode::getReward).orElse(null));
  }

  @PostMapping
  public ResponseEntity<Object> take(@RequestBody(required = false) JsonNode body) {
    Auth.User user = Requests.requireUser(request);
    if (user.childId() != null) throw new HttpError(ApiError.PARENT_ONLY);
    PromoReward reward = promos.redeem((int) user.id(), Json.text(Json.at(body, PromoFields.CODE)), false);
    return ok(PromoFields.PROMO, reward == null ? null : reward.wire());
  }
}
