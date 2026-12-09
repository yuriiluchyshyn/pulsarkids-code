package com.pulsarkids.api.web.billing;

import com.pulsarkids.api.model.billing.BillingFields;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.core.billing.subscription.ChildrenAdded;
import com.pulsarkids.api.service.billing.subscription.change.ChildrenPurchaseService;
import com.pulsarkids.api.core.billing.subscription.ChildrenQuote;
import com.pulsarkids.api.service.billing.subscription.allowance.PlanAllowanceService;
import com.stripe.exception.StripeException;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * Places for more children on Family (the paid mode on, else 503 `billing_off`):
 *
 *   POST /api/billing/children/preview  { add }
 *        → { add, children, childrenAfter, amount, currency, prorationDate, trialing, nextCharge }
 *          what adding `add` children costs NOW (Stripe's prorations, in minor units); nothing is charged
 *   POST /api/billing/children          { add, prorationDate, amount }   the parent approved the amount shown:
 *        Stripe charges it at once and the children are added → the state as `me` + { charged: { amount, currency } };
 *        409 `price_changed` when the amount is no longer that, 402 `payment_failed` when the card is declined
 *        (then nothing changes). A letter about it goes to the parent.
 *
 * A parent's session only (403 `parent_only` for a child's).
 */
@Slf4j
@RestController
@RequiredArgsConstructor
public class ChildrenPurchaseController extends ApiController {
  private final ChildrenPurchaseService childrenPurchase;
  private final PlanAllowanceService allowances;
  private final BillingGuard guard;

  /** How many children are asked to be added: a whole number from 1. */
  private static int added(JsonNode body) {
    JsonNode add = Json.at(body, BillingFields.ADD);
    if (!Json.isInt(add) || Json.intOf(add) < 1 || Json.intOf(add) > 100) throw new HttpError(ApiError.INVALID_CHILDREN);
    return (int) Json.intOf(add);
  }

  @PostMapping(Routes.BILLING_CHILDREN_PREVIEW)
  public ResponseEntity<Object> previewChildren(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = CheckoutController.requireParent(request);
    guard.requireOn();
    try {
      ChildrenQuote quote = childrenPurchase.quoteChildren((int) user.id(), added(body));
      return CheckoutController.fresh(Json.map(
          BillingFields.ADD, quote.add(),
          Fields.CHILDREN, quote.children(),
          BillingFields.CHILDREN_AFTER, quote.childrenAfter(),
          Fields.AMOUNT, quote.amount(),
          Fields.CURRENCY, quote.currency(),
          BillingFields.PRORATION_DATE, quote.prorationDate(),
          BillingFields.TRIALING, quote.trialing(),
          BillingFields.NEXT_CHARGE, Json.iso(quote.nextCharge())));
    } catch (StripeException err) {
      log.error("[billing] children not quoted: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  @PostMapping(Routes.BILLING_CHILDREN)
  public ResponseEntity<Object> addChildren(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = CheckoutController.requireParent(request);
    guard.requireOn();
    JsonNode date = Json.at(body, BillingFields.PRORATION_DATE);
    JsonNode shown = Json.at(body, Fields.AMOUNT);
    if (!Json.isInt(date) || !Json.isInt(shown)) throw new HttpError(ApiError.PRICE_CHANGED);
    try {
      ChildrenAdded done = childrenPurchase.addChildren((int) user.id(), added(body), Json.intOf(date), Json.intOf(shown), messages.lang());
      // The state as the cabinet reads it, and what was charged for this.
      Map<String, Object> state = new java.util.LinkedHashMap<>(allowances.stateOf((int) user.id()));
      state.put(BillingFields.CHARGED, Json.map(Fields.AMOUNT, done.charged(), Fields.CURRENCY, done.currency()));
      return CheckoutController.fresh(state);
    } catch (StripeException err) {
      log.error("[billing] children not added: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }
}
