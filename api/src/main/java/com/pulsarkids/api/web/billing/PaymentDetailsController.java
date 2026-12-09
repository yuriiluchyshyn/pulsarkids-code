package com.pulsarkids.api.web.billing;

import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.service.billing.stripe.BillingStatusService;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.core.billing.subscription.BillingAddress;
import com.pulsarkids.api.service.billing.subscription.payment.PaymentDetailsService;
import com.stripe.exception.StripeException;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * How the family pays (the paid mode on, else 503 `billing_off`):
 *
 *   GET  /api/billing/details        → { card: { id, brand, last4, expMonth, expYear, isDefault } | null, cards: [card…],
 *                                      invoices: [{ id, number, created, amount, currency, status, hostedUrl, pdfUrl }] }
 *                                    the cards of the account (the one the subscription is paid with first) and the latest invoices (Stripe's)
 *   POST   /api/billing/cards        → { clientSecret, publishableKey }   a SetupIntent: the page adds a card with Stripe's own fields
 *   PUT    /api/billing/cards        { id }   the subscription is paid with this card from now on
 *   DELETE /api/billing/cards?id=…   the card taken off the account (409 `card_required` for the last one of a paid
 *                                    subscription; on Basic every card may go — the next payment asks for one)
 *   PUT    /api/billing/address      { name?, address: { line1, line2?, city?, state?, postalCode?, country } } → the details
 *                                    the billing address on the Stripe customer and its cards (400 `invalid_address`);
 *                                    `details` carries it as `address` (null — none yet)
 *   POST /api/billing/portal         { flow?: "card" } → { url }   Stripe's portal: the card, the invoices; `card` — straight at changing the card
 *
 * A parent's session only (403 `parent_only` for a child's).
 */
@Slf4j
@RestController
@RequiredArgsConstructor
public class PaymentDetailsController extends ApiController {
  /** The longest part of an address that is taken (Stripe's own limit is higher). */
  private static final int ADDRESS_PART_MAX = 200;
  private static final String CABINET_SUBSCRIPTION = "/parent/subscription";
  private static final String CABINET = "/parent";

  private final PaymentDetailsService paymentDetails;
  private final BillingStatusService billingStatus;
  private final BillingGuard guard;

  @GetMapping(Routes.BILLING_DETAILS)
  public ResponseEntity<Object> details(HttpServletRequest request) {
    Auth.User user = CheckoutController.requireParent(request);
    guard.requireOn();
    try {
      return CheckoutController.fresh(paymentDetails.details((int) user.id()));
    } catch (StripeException err) {
      log.error("[billing] details not read: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  @PostMapping(Routes.BILLING_CARDS)
  public ResponseEntity<Object> setupCard(HttpServletRequest request) {
    Auth.User user = CheckoutController.requireParent(request);
    guard.requireOn();
    try {
      return CheckoutController.fresh(Json.map(BillingFields.CLIENT_SECRET, paymentDetails.setupCard((int) user.id()), BillingFields.PUBLISHABLE_KEY, billingStatus.publishableKey()));
    } catch (StripeException err) {
      log.error("[billing] card setup not begun: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  @PutMapping(Routes.BILLING_CARDS)
  public ResponseEntity<Object> defaultCard(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = CheckoutController.requireParent(request);
    guard.requireOn();
    try {
      paymentDetails.makeDefaultCard((int) user.id(), Json.text(Json.at(body, Fields.ID)));
      return CheckoutController.fresh(paymentDetails.details((int) user.id()));
    } catch (StripeException err) {
      log.error("[billing] default card not set: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  @DeleteMapping(Routes.BILLING_CARDS)
  public ResponseEntity<Object> removeCard(HttpServletRequest request, @RequestParam(name = Fields.ID, required = false) String id) {
    Auth.User user = CheckoutController.requireParent(request);
    guard.requireOn();
    try {
      paymentDetails.removeCard((int) user.id(), id);
      return CheckoutController.fresh(paymentDetails.details((int) user.id()));
    } catch (StripeException err) {
      log.error("[billing] card not removed: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  /** A part of the address: trimmed, null when empty; 400 `invalid_address` when too long. */
  private static String addressPart(JsonNode node) {
    String text = Json.text(node);
    if (text == null || text.isBlank()) return null;
    String part = text.strip();
    if (part.length() > ADDRESS_PART_MAX) throw new HttpError(ApiError.INVALID_ADDRESS);
    return part;
  }

  @PutMapping(Routes.BILLING_ADDRESS)
  public ResponseEntity<Object> address(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = CheckoutController.requireParent(request);
    guard.requireOn();
    JsonNode address = Json.at(body, BillingFields.ADDRESS);
    String line1 = addressPart(Json.at(address, BillingFields.LINE1));
    String country = addressPart(Json.at(address, Fields.COUNTRY));
    if (line1 == null || country == null || !country.matches("[A-Za-z]{2}")) throw new HttpError(ApiError.INVALID_ADDRESS);
    BillingAddress given = new BillingAddress(
        addressPart(Json.at(body, Fields.NAME)),
        line1,
        addressPart(Json.at(address, BillingFields.LINE2)),
        addressPart(Json.at(address, BillingFields.CITY)),
        addressPart(Json.at(address, Fields.STATE)),
        addressPart(Json.at(address, BillingFields.POSTAL_CODE)),
        country.toUpperCase(java.util.Locale.ROOT));
    try {
      if (!paymentDetails.setAddress((int) user.id(), given)) throw new HttpError(ApiError.NO_SUBSCRIPTION);
      return CheckoutController.fresh(paymentDetails.details((int) user.id()));
    } catch (com.stripe.exception.InvalidRequestException err) {
      // Stripe refused the address itself (a country it does not know, a postal code of the wrong shape).
      // Only which field Stripe refused, never its words: they may repeat the address, which is Stripe's alone.
      log.info("[billing] address of account {} refused by Stripe (param {})", user.id(), err.getParam());
      throw new HttpError(ApiError.INVALID_ADDRESS);
    } catch (StripeException err) {
      log.error("[billing] address not saved: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  @PostMapping(Routes.BILLING_PORTAL)
  public ResponseEntity<Object> portal(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = CheckoutController.requireParent(request);
    guard.requireOn();
    // `flow: "card"` opens the portal straight at changing the card, and brings the parent back to the subscription's page.
    boolean card = "card".equals(Json.text(Json.at(body, BillingFields.FLOW)));
    try {
      return CheckoutController.fresh(Json.map(BillingFields.URL, paymentDetails.portal((int) user.id(), CheckoutController.parentsOrigin(request) + (card ? CABINET_SUBSCRIPTION : CABINET), card, com.pulsarkids.api.model.Lang.firstOf(request.getLocales()))));
    } catch (StripeException err) {
      log.error("[billing] portal not opened: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }
}
