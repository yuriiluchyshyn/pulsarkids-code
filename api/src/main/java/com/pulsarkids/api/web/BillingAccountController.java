package com.pulsarkids.api.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Auth;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.BillingPeriod;
import com.pulsarkids.api.model.CancelReason;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.PlanChoice;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.BillingService;
import com.pulsarkids.api.service.MarketingService;
import com.pulsarkids.api.service.SubscriptionService;
import com.stripe.exception.StripeException;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The plan of the signed-in parent's account (the paywall and the cabinet):
 *
 *   GET  /api/billing/me             → { paidMode, access, mustChoose, plan, gift }
 *   POST /api/billing/choose         { plan: "free" }   the free plan
 *   PUT  /api/billing/subscription   { children?, period? }   change the paid plan (Stripe prorates);
 *                                    { cancel: true, reason?, comment? }   Family ends NOW, no refund for the days left,
 *                                    Stripe is told why (`CancelReason`), and Basic begins at once;
 *                                    { cancel: false }   keep a Family that was set to end with its period (before 2026-11-25)
 *   POST /api/billing/retention      the discount offered instead of cancelling (`retention_coupon_<period>` of the plan)
 *                                    is put on the next invoice — once per subscription (409 `retention_taken`)
 *   POST /api/billing/children/preview  { add }
 *        → { add, children, childrenAfter, amount, currency, prorationDate, trialing, nextCharge }
 *          what adding `add` children costs NOW (Stripe's prorations, in minor units); nothing is charged
 *   POST /api/billing/children          { add, prorationDate, amount }   the parent approved the amount shown:
 *        Stripe charges it at once and the children are added → the state as `me` + { charged: { amount, currency } };
 *        409 `price_changed` when the amount is no longer that, 402 `payment_failed` when the card is declined
 *        (then nothing changes). A letter about it goes to the parent.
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
 *   (PUT subscription refuses with 409 `children_in_use` to give up a place a child's profile is in)
 *
 * A parent's session only (403 `parent_only` for a child's). The changes need
 * the paid mode on (503 `billing_off`); `me` always answers — with `paidMode: false`.
 */
@RestController
@RequiredArgsConstructor
public class BillingAccountController extends ApiController {
  private static final String CABINET = "/parent";
  private static final String CABINET_SUBSCRIPTION = "/parent/subscription";

  private final SubscriptionService subscriptions;
  private final BillingService billing;
  private final MarketingService marketing;

  private void requireOn() {
    if (!billing.configured() || !marketing.paidModeOn()) throw new HttpError(ApiError.BILLING_OFF);
  }

  @GetMapping(Routes.BILLING_ME)
  public ResponseEntity<Object> me(HttpServletRequest request) {
    Auth.User user = CheckoutController.requireParent(request);
    return CheckoutController.fresh(subscriptions.stateOf((int) user.id()));
  }

  @PostMapping(Routes.BILLING_CHOOSE)
  public ResponseEntity<Object> choose(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = CheckoutController.requireParent(request);
    // Basic is a subscription of nothing in Stripe, in the region of the parent's country.
    requireOn();
    if (Wire.of(PlanChoice.class, Json.at(body, Fields.PLAN)) != PlanChoice.FREE) throw new HttpError(ApiError.INVALID_PLAN);
    subscriptions.chooseFree((int) user.id(), user.email(), Requests.country(request), messages.lang());
    return CheckoutController.fresh(subscriptions.stateOf((int) user.id()));
  }

  @PutMapping(Routes.BILLING_SUBSCRIPTION)
  public ResponseEntity<Object> change(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = CheckoutController.requireParent(request);
    requireOn();
    try {
      JsonNode cancel = Json.at(body, Fields.CANCEL);
      if (cancel.isBoolean() && cancel.booleanValue()) {
        CancelReason reason = Wire.of(CancelReason.class, Json.at(body, Fields.REASON));
        JsonNode comment = Json.at(body, Fields.COMMENT);
        if (!subscriptions.cancelNow((int) user.id(), user.email(), reason, comment.isTextual() ? comment.asText() : null, Requests.country(request), messages.lang())) {
          throw new HttpError(ApiError.NO_SUBSCRIPTION);
        }
      } else if (cancel.isBoolean()) {
        subscriptions.setCancel((int) user.id(), false);
      } else {
        JsonNode children = Json.at(body, Fields.CHILDREN);
        BillingPeriod period = Wire.of(BillingPeriod.class, Json.at(body, Fields.PERIOD));
        if (Json.present(children) && !Json.isInt(children)) throw new HttpError(ApiError.INVALID_CHILDREN);
        if (!Json.present(children) && period == null) throw new HttpError(ApiError.INVALID_PLAN);
        subscriptions.change((int) user.id(), Json.present(children) ? (int) Json.intOf(children) : null, period);
      }
    } catch (StripeException err) {
      log.error("[billing] subscription not changed: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
    return CheckoutController.fresh(subscriptions.stateOf((int) user.id()));
  }

  @PostMapping(Routes.BILLING_RETENTION)
  public ResponseEntity<Object> retention(HttpServletRequest request) {
    Auth.User user = CheckoutController.requireParent(request);
    requireOn();
    try {
      switch (subscriptions.takeRetention((int) user.id())) {
        case NOT_FAMILY -> throw new HttpError(ApiError.NO_SUBSCRIPTION);
        case TAKEN -> throw new HttpError(ApiError.RETENTION_TAKEN);
        case NONE -> throw new HttpError(ApiError.NO_RETENTION);
        case GIVEN -> log.info("[billing] the discount to stay given to account {}", user.id());
      }
    } catch (StripeException err) {
      log.error("[billing] the discount to stay not given: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
    return CheckoutController.fresh(subscriptions.stateOf((int) user.id()));
  }

  /** How many children are asked to be added: a whole number from 1. */
  private static int added(JsonNode body) {
    JsonNode add = Json.at(body, Fields.ADD);
    if (!Json.isInt(add) || Json.intOf(add) < 1 || Json.intOf(add) > 100) throw new HttpError(ApiError.INVALID_CHILDREN);
    return (int) Json.intOf(add);
  }

  @PostMapping(Routes.BILLING_CHILDREN_PREVIEW)
  public ResponseEntity<Object> previewChildren(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = CheckoutController.requireParent(request);
    requireOn();
    try {
      SubscriptionService.ChildrenQuote quote = subscriptions.quoteChildren((int) user.id(), added(body));
      return CheckoutController.fresh(Json.map(
          Fields.ADD, quote.add(),
          Fields.CHILDREN, quote.children(),
          Fields.CHILDREN_AFTER, quote.childrenAfter(),
          Fields.AMOUNT, quote.amount(),
          Fields.CURRENCY, quote.currency(),
          Fields.PRORATION_DATE, quote.prorationDate(),
          Fields.TRIALING, quote.trialing(),
          Fields.NEXT_CHARGE, Json.iso(quote.nextCharge())));
    } catch (StripeException err) {
      log.error("[billing] children not quoted: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  @PostMapping(Routes.BILLING_CHILDREN)
  public ResponseEntity<Object> addChildren(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = CheckoutController.requireParent(request);
    requireOn();
    JsonNode date = Json.at(body, Fields.PRORATION_DATE);
    JsonNode shown = Json.at(body, Fields.AMOUNT);
    if (!Json.isInt(date) || !Json.isInt(shown)) throw new HttpError(ApiError.PRICE_CHANGED);
    try {
      SubscriptionService.ChildrenAdded done = subscriptions.addChildren((int) user.id(), added(body), Json.intOf(date), Json.intOf(shown), messages.lang());
      // The state as the cabinet reads it, and what was charged for this.
      Map<String, Object> state = new java.util.LinkedHashMap<>(subscriptions.stateOf((int) user.id()));
      state.put(Fields.CHARGED, Json.map(Fields.AMOUNT, done.charged(), Fields.CURRENCY, done.currency()));
      return CheckoutController.fresh(state);
    } catch (StripeException err) {
      log.error("[billing] children not added: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  @GetMapping(Routes.BILLING_DETAILS)
  public ResponseEntity<Object> details(HttpServletRequest request) {
    Auth.User user = CheckoutController.requireParent(request);
    requireOn();
    try {
      return CheckoutController.fresh(subscriptions.details((int) user.id()));
    } catch (StripeException err) {
      log.error("[billing] details not read: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  @PostMapping(Routes.BILLING_CARDS)
  public ResponseEntity<Object> setupCard(HttpServletRequest request) {
    Auth.User user = CheckoutController.requireParent(request);
    requireOn();
    try {
      return CheckoutController.fresh(Json.map(Fields.CLIENT_SECRET, subscriptions.setupCard((int) user.id()), Fields.PUBLISHABLE_KEY, billing.publishableKey()));
    } catch (StripeException err) {
      log.error("[billing] card setup not begun: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  @PutMapping(Routes.BILLING_CARDS)
  public ResponseEntity<Object> defaultCard(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = CheckoutController.requireParent(request);
    requireOn();
    try {
      subscriptions.makeDefaultCard((int) user.id(), Json.text(Json.at(body, Fields.ID)));
      return CheckoutController.fresh(subscriptions.details((int) user.id()));
    } catch (StripeException err) {
      log.error("[billing] default card not set: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  @DeleteMapping(Routes.BILLING_CARDS)
  public ResponseEntity<Object> removeCard(HttpServletRequest request, @RequestParam(name = Fields.ID, required = false) String id) {
    Auth.User user = CheckoutController.requireParent(request);
    requireOn();
    try {
      subscriptions.removeCard((int) user.id(), id);
      return CheckoutController.fresh(subscriptions.details((int) user.id()));
    } catch (StripeException err) {
      log.error("[billing] card not removed: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  /** The longest part of an address that is taken (Stripe's own limit is higher). */
  private static final int ADDRESS_PART_MAX = 200;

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
    requireOn();
    JsonNode address = Json.at(body, Fields.ADDRESS);
    String line1 = addressPart(Json.at(address, Fields.LINE1));
    String country = addressPart(Json.at(address, Fields.COUNTRY));
    if (line1 == null || country == null || !country.matches("[A-Za-z]{2}")) throw new HttpError(ApiError.INVALID_ADDRESS);
    SubscriptionService.BillingAddress given = new SubscriptionService.BillingAddress(
        addressPart(Json.at(body, Fields.NAME)),
        line1,
        addressPart(Json.at(address, Fields.LINE2)),
        addressPart(Json.at(address, Fields.CITY)),
        addressPart(Json.at(address, Fields.STATE)),
        addressPart(Json.at(address, Fields.POSTAL_CODE)),
        country.toUpperCase(java.util.Locale.ROOT));
    try {
      if (!subscriptions.setAddress((int) user.id(), given)) throw new HttpError(ApiError.NO_SUBSCRIPTION);
      return CheckoutController.fresh(subscriptions.details((int) user.id()));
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
    requireOn();
    // `flow: "card"` opens the portal straight at changing the card, and brings the parent back to the subscription's page.
    boolean card = "card".equals(Json.text(Json.at(body, Fields.FLOW)));
    try {
      return CheckoutController.fresh(Json.map(Fields.URL, subscriptions.portal((int) user.id(), CheckoutController.parentsOrigin(request) + (card ? CABINET_SUBSCRIPTION : CABINET), card, com.pulsarkids.api.model.Lang.firstOf(request.getLocales()))));
    } catch (StripeException err) {
      log.error("[billing] portal not opened: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }
}
