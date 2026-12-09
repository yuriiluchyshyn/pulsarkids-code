package com.pulsarkids.api.web.billing;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.service.billing.subscription.promo.PromoCodeService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * A code typed at the payment: POST /api/billing/promo { code, period } → { code, percent }, a parent signed in.
 * 404 `promo_not_found`, 400 `promo_expired`, `promo_other_account`, `promo_campaign`, `promo_year_only`, `promo_month_only`.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.BILLING_PROMO)
public class BillingPromoController extends ApiController {
  private final PromoCodeService promoCodes;
  private final HttpServletRequest request;

  @PostMapping
  public ResponseEntity<Object> check(@RequestBody(required = false) JsonNode body) {
    Auth.User user = CheckoutController.requireParent(request);
    return CheckoutController.fresh(promoCodes.checkCode((int) user.id(), Json.text(Json.at(body, Fields.CODE)), Wire.of(BillingPeriod.class, Json.at(body, Fields.PERIOD))));
  }
}
