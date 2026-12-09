package com.pulsarkids.api.web.billing;

import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.AfterCancel;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.billing.CancelReason;
import com.pulsarkids.api.model.billing.PlanChoice;
import com.pulsarkids.api.model.billing.WithdrawalReceived;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.account.AccountErasureService;
import com.pulsarkids.api.service.account.AccountService;
import com.pulsarkids.api.service.billing.subscription.cancel.CancellationService;
import com.pulsarkids.api.service.billing.subscription.checkout.CheckoutService;
import com.pulsarkids.api.service.billing.subscription.allowance.PlanAllowanceService;
import com.pulsarkids.api.service.billing.subscription.change.PlanChangeService;
import com.pulsarkids.api.core.billing.subscription.Withdrawn;
import com.stripe.exception.StripeException;
import jakarta.servlet.http.HttpServletRequest;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * The plan of the signed-in parent's account (the paywall and the cabinet):
 *
 *
 *   GET  /api/billing/me             → { paidMode, access, mustChoose, plan, gift }
 *   POST /api/billing/choose         { plan: "free" }   the free plan
 *   PUT  /api/billing/subscription   { children?, period? }   change the paid plan (Stripe prorates);
 *                                    { plan: "basic", period, childrenToRemove? }   Family goes down to Basic when its paid
 *                                    period ends (`PlanChangeService.moveDown`); the ticked children are deleted that day;
 *                                    { cancel: true, reason?, comment?, then?, childrenToRemove? }   Family is set to end
 *                                    with its paid period (it works until then, nothing more is charged), Stripe is told
 *                                    why (`CancelReason`); when it ends (`StripeWebhookController`), `then` (`AfterCancel`):
 *                                    `free` (also when absent) — Basic, and the `childrenToRemove` (the family's own ids,
 *                                    404 `child_not_found` otherwise) are deleted; `none` — no plan at all, and every
 *                                    child is deleted for good, with everything of theirs;
 *                                    { cancel: false }   «Відновити підписку»: keep a Family that was set to end with its
 *                                    period — it renews, and nothing written for its end is done; also takes back a move down
 *   POST /api/billing/withdrawal     withdrawal from the contract within 14 days: Family ends, refund less the days used,
 *                                    the receipt by email, the account erased whole
 *   POST /api/billing/retention      the discount offered instead of cancelling (`retention_coupon_<period>` of the plan)
 *                                    is put on the next invoice — once per subscription (409 `retention_taken`)
 *   (PUT subscription refuses with 409 `children_in_use` to give up a place a child's profile is in)
 *
 * The changes need the paid mode on (503 `billing_off`); `me` always answers — with `paidMode: false`.
 *
 * A parent's session only (403 `parent_only` for a child's).
 */
@Slf4j
@RestController
@RequiredArgsConstructor
public class SubscriptionController extends ApiController {
  private final CancellationService cancellations;
  private final CheckoutService checkouts;
  private final PlanAllowanceService allowances;
  private final PlanChangeService planChanges;
  private final CatalogService catalogs;
  private final AccountService accounts;
  private final AccountErasureService erasure;
  private final ApplicationEventPublisher events;
  private final BillingGuard guard;

  @GetMapping(Routes.BILLING_ME)
  public ResponseEntity<Object> me(HttpServletRequest request) {
    Auth.User user = CheckoutController.requireParent(request);
    return CheckoutController.fresh(allowances.stateOf((int) user.id()));
  }

  @PostMapping(Routes.BILLING_CHOOSE)
  public ResponseEntity<Object> choose(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = CheckoutController.requireParent(request);
    // Basic is a subscription of nothing in Stripe, in the region of the parent's country.
    guard.requireOn();
    if (Wire.of(PlanChoice.class, Json.at(body, Fields.PLAN)) != PlanChoice.FREE) throw new HttpError(ApiError.INVALID_PLAN);
    checkouts.chooseFree((int) user.id(), user.email(), Requests.country(request), messages.lang());
    return CheckoutController.fresh(allowances.stateOf((int) user.id()));
  }

  @PutMapping(Routes.BILLING_SUBSCRIPTION)
  public ResponseEntity<Object> change(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Auth.User user = CheckoutController.requireParent(request);
    guard.requireOn();
    try {
      JsonNode cancel = Json.at(body, BillingFields.CANCEL);
      if (cancel.isBoolean() && cancel.booleanValue()) {
        CancelReason reason = Wire.of(CancelReason.class, Json.at(body, BillingFields.REASON));
        JsonNode comment = Json.at(body, BillingFields.COMMENT);
        // Whatever a tab opened earlier asks for, the free plan comes after: nothing is deleted but what was ticked.
        AfterCancel then = AfterCancel.FREE;
        int parentId = (int) user.id();
        List<String> remove = ownChildren(parentId, body);
        // Nothing is deleted now: Family works to the end of its period, and then the webhook does what is written on it.
        if (!cancellations.cancelAtPeriodEnd(parentId, reason, comment.isTextual() ? comment.asText() : null, then, remove)) {
          throw new HttpError(ApiError.NO_SUBSCRIPTION);
        }
      } else if (cancel.isBoolean()) {
        cancellations.setCancel((int) user.id(), false);
      } else if (Json.present(Json.at(body, Fields.PLAN))) {
        BillingPeriod period = Wire.of(BillingPeriod.class, Json.at(body, Fields.PERIOD));
        if (Wire.of(PlanTier.class, Json.at(body, Fields.PLAN)) != PlanTier.BASIC || period == null) throw new HttpError(ApiError.INVALID_PLAN);
        planChanges.moveDown((int) user.id(), period, ownChildren((int) user.id(), body));
      } else {
        JsonNode children = Json.at(body, Fields.CHILDREN);
        BillingPeriod period = Wire.of(BillingPeriod.class, Json.at(body, Fields.PERIOD));
        if (Json.present(children) && !Json.isInt(children)) throw new HttpError(ApiError.INVALID_CHILDREN);
        if (!Json.present(children) && period == null) throw new HttpError(ApiError.INVALID_PLAN);
        planChanges.change((int) user.id(), Json.present(children) ? (int) Json.intOf(children) : null, period);
      }
    } catch (StripeException err) {
      log.error("[billing] subscription not changed: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
    return CheckoutController.fresh(allowances.stateOf((int) user.id()));
  }

  /** The children the parent ticked to be deleted with the end of the period — only the family's own. */
  private List<String> ownChildren(int parentId, JsonNode body) {
    List<String> ids = new ArrayList<>();
    for (JsonNode id : Json.at(body, BillingFields.CHILDREN_TO_REMOVE)) {
      if (!id.isTextual() || !accounts.ownsChild(parentId, id.asText())) throw new HttpError(ApiError.CHILD_NOT_FOUND);
      ids.add(id.asText());
    }
    return ids;
  }

  /**
   * «Відмовитися від договору» (EU 2011/83, art. 11a), within 14 days of Family's start: Family
   * ends at once and is refunded less the days it ran (`CancellationService.withdraw`, Stripe sends the letter about the
   * refund), the receipt goes to the parent (`WithdrawalReceived` → `mail/service/letters/WithdrawalLetter`), and the account is
   * erased whole, with every child and all their progress (`AccountErasureService.eraseAll` — no access is left, so
   * nothing of it is kept). → { ok, refunded: { amount, currency } | null }. 409 `withdrawal_closed` past the 14 days
   * or for a gift; 409 `no_subscription` without Family.
   */
  @PostMapping(Routes.BILLING_WITHDRAWAL)
  public ResponseEntity<Object> withdraw(HttpServletRequest request) {
    Auth.User user = CheckoutController.requireParent(request);
    guard.requireOn();
    int parentId = (int) user.id();
    Lang lang = messages.lang();
    Withdrawn withdrawn;
    String planName;
    try {
      withdrawn = cancellations.withdraw(parentId);
      planName = CatalogProducts.planName(catalogs.catalog(), withdrawn.planId(), lang);
    } catch (StripeException err) {
      log.error("[billing] withdrawal of account {} not taken: {}", parentId, err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
    events.publishEvent(new WithdrawalReceived(user.email(), lang, planName, withdrawn.period(), withdrawn.startedAt(), withdrawn.at(), withdrawn.refunded(), withdrawn.currency()));
    try {
      erasure.eraseAll(parentId);
    } catch (AccountErasureService.Refused err) {
      // The contract has ended and the money is on its way: the account left behind is the owner's to finish (admin → erasure).
      log.error("[erase] account {} withdrew, but is not erased whole: {}", parentId, err.getMessage());
    }
    return ok(Json.map(Fields.OK, true, BillingFields.REFUNDED, withdrawn.refunded() > 0 ? Json.map(Fields.AMOUNT, withdrawn.refunded(), Fields.CURRENCY, withdrawn.currency()) : null));
  }

  @PostMapping(Routes.BILLING_RETENTION)
  public ResponseEntity<Object> retention(HttpServletRequest request) {
    Auth.User user = CheckoutController.requireParent(request);
    guard.requireOn();
    try {
      switch (cancellations.takeRetention((int) user.id())) {
        case NOT_FAMILY -> throw new HttpError(ApiError.NO_SUBSCRIPTION);
        case TAKEN -> throw new HttpError(ApiError.RETENTION_TAKEN);
        case NONE -> throw new HttpError(ApiError.NO_RETENTION);
        case GIVEN -> log.info("[billing] the discount to stay given to account {}", user.id());
      }
    } catch (StripeException err) {
      log.error("[billing] the discount to stay not given: {}", err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
    return CheckoutController.fresh(allowances.stateOf((int) user.id()));
  }
}
