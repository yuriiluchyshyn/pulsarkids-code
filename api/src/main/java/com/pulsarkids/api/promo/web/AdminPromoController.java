package com.pulsarkids.api.promo.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.promo.PromoFields;
import com.pulsarkids.api.promo.PromoRoutes;
import com.pulsarkids.api.promo.core.PromoRules;
import com.pulsarkids.api.promo.service.PromoService;
import com.pulsarkids.api.web.ApiController;
import com.pulsarkids.api.web.HttpError;
import com.pulsarkids.api.web.Requests;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin: «Промокоди» →
 *   GET   /api/admin/promocodes                     → { codes: [{ id, code, audience, reward, …, used, accounts: [...] }], suggestion }
 *   PUT   /api/admin/promocodes { id?, code, audience, reward, discountPercent?, trialDays?, offerCode?, maxUses?, note?, expiresAt?, active? } → { codes }
 *   PATCH /api/admin/promocodes { id, active }      → { codes }
 * `suggestion` — a fresh random code for «🎲». Requires `x-admin-key`.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(PromoRoutes.ADMIN)
public class AdminPromoController extends ApiController {
  private final PromoService promos;
  private final HttpServletRequest request;

  private ResponseEntity<Object> all() {
    return ok(PromoFields.CODES, promos.list(), PromoFields.SUGGESTION, PromoRules.random());
  }

  @GetMapping
  public ResponseEntity<Object> read() {
    Requests.requireAdmin(request);
    return all();
  }

  @PutMapping
  public ResponseEntity<Object> save(@RequestBody(required = false) JsonNode body) {
    Requests.requireAdmin(request);
    promos.save(body);
    return all();
  }

  @PatchMapping
  public ResponseEntity<Object> toggle(@RequestBody(required = false) JsonNode body) {
    Requests.requireAdmin(request);
    JsonNode id = Json.at(body, PromoFields.ID);
    JsonNode active = Json.at(body, PromoFields.ACTIVE);
    if (!Json.isInt(id) || !active.isBoolean()) throw new HttpError(ApiError.INVALID_PROMO);
    promos.setActive((int) Json.intOf(id), active.booleanValue());
    return all();
  }
}
