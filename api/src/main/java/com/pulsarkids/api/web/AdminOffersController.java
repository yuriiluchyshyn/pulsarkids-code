package com.pulsarkids.api.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.BillingPeriod;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.BillingService;
import com.pulsarkids.api.service.OfferService;
import com.stripe.exception.StripeException;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin: the owner's offers — Stripe promotion codes and how a link takes them →
 *   GET    /api/admin/offers                → { offers: [{ code, promotionCodeId, fullDiscount, cardRequired, children, period, note, createdAt, gifts, stripe }] }
 *   GET    /api/admin/offers?code=SUMMER    → the code as Stripe has it: { code, active, percentOff, amountOff, currency, duration, durationInMonths, fullDiscount, giftable, … }
 *   PUT    /api/admin/offers  { code, cardRequired, children, period, note? }  → { offers }   made, or changed
 *   DELETE /api/admin/offers?id=promo_…    → { offers }
 * 404 `offer_not_found` — Stripe has no such code; 503 `billing_off` — no Stripe key. Requires `x-admin-key`.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.ADMIN_OFFERS)
public class AdminOffersController extends ApiController {
  private final BillingService billing;
  private final OfferService offers;

  private void requireStripe(HttpServletRequest request) {
    Requests.requireAdmin(request);
    if (!billing.configured()) throw new HttpError(ApiError.BILLING_OFF);
  }

  private ResponseEntity<Object> all() throws StripeException {
    return ok(Fields.OFFERS, offers.list());
  }

  @GetMapping
  public ResponseEntity<Object> read(HttpServletRequest request, @RequestParam(name = Fields.CODE, required = false) String code) {
    requireStripe(request);
    try {
      return code == null ? all() : ok(offers.check(code));
    } catch (StripeException err) {
      log.error("[offers] Stripe not read: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  @PutMapping
  public ResponseEntity<Object> save(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    requireStripe(request);
    JsonNode children = Json.at(body, Fields.CHILDREN);
    JsonNode card = Json.at(body, Fields.CARD_REQUIRED);
    if (!Json.isInt(children) || !card.isBoolean()) throw new HttpError(ApiError.INVALID_OFFER);
    try {
      offers.save(Json.text(Json.at(body, Fields.CODE)), card.booleanValue(), (int) Json.intOf(children), Wire.of(BillingPeriod.class, Json.at(body, Fields.PERIOD)), Json.text(Json.at(body, Fields.NOTE)));
      return all();
    } catch (StripeException err) {
      log.error("[offers] offer not saved: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  @DeleteMapping
  public ResponseEntity<Object> delete(HttpServletRequest request, @RequestParam(name = Fields.ID, required = false) String id) {
    requireStripe(request);
    if (id == null || id.isBlank()) throw new HttpError(ApiError.INVALID_ID);
    offers.delete(id.strip());
    try {
      return all();
    } catch (StripeException err) {
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }
}
