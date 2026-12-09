package com.pulsarkids.api.web.billing;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.ApiController;

import com.pulsarkids.api.model.HttpError;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.model.billing.AfterCancel;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.billing.CancelReason;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.billing.PlanChoice;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.model.billing.WithdrawalReceived;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.account.AccountErasureService;
import com.pulsarkids.api.service.account.AccountService;
import com.pulsarkids.api.service.billing.BillingService;
import com.pulsarkids.api.service.marketing.MarketingService;
import com.pulsarkids.api.service.billing.SubscriptionService;
import java.util.ArrayList;
import java.util.List;
import com.stripe.exception.StripeException;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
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
 *                                    { plan: "basic", period, childrenToRemove? }   Family goes down to Basic when its paid
 *                                    period ends (`SubscriptionService.moveDown`); the ticked children are deleted that day;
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
  private final AccountService accounts;
  private final AccountErasureService erasure;
  private final ApplicationEventPublisher events;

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
        // Whatever a tab opened earlier asks for, the free plan comes after: nothing is deleted but what was ticked.
        AfterCancel then = AfterCancel.FREE;
        int parentId = (int) user.id();
        List<String> remove = ownChildren(parentId, body);
        // Nothing is deleted now: Family works to the end of its period, and then the webhook does what is written on it.
        if (!subscriptions.cancelAtPeriodEnd(parentId, reason, comment.isTextual() ? comment.asText() : null, then, remove)) {
          throw new HttpError(ApiError.NO_SUBSCRIPTION);
        }
      } else if (cancel.isBoolean()) {
        subscriptions.setCancel((int) user.id(), false);
      } else if (Json.present(Json.at(body, Fields.PLAN))) {
        BillingPeriod period = Wire.of(BillingPeriod.class, Json.at(body, Fields.PERIOD));
        if (Wire.of(PlanTier.class, Json.at(body, Fields.PLAN)) != PlanTier.BASIC || period == null) throw new HttpError(ApiError.INVALID_PLAN);
        subscriptions.moveDown((int) user.id(), period, ownChildren((int) user.id(), body));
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

  /** The children the parent ticked to be deleted with the end of the period — only the family's own. */
  private List<String> ownChildren(int parentId, JsonNode body) {
    List<String> ids = new ArrayList<>();
    for (JsonNode id : Json.at(body, Fields.CHILDREN_TO_REMOVE)) {
      if (!id.isTextual() || !accounts.ownsChild(parentId, id.asText())) throw new HttpError(ApiError.CHILD_NOT_FOUND);
      ids.add(id.asText());
    }
    return ids;
  }

  /**
   * «Відмовитися від договору» (EU 2011/83, art. 11a), within 14 days of Family's start: Family
   * ends at once and is refunded less the days it ran (`SubscriptionService.withdraw`, Stripe sends the letter about the
   * refund), the receipt goes to the parent (`WithdrawalReceived` → `mail/service/WithdrawalLetter`), and the account is
   * erased whole, with every child and all their progress (`AccountErasureService.eraseAll` — no access is left, so
   * nothing of it is kept). → { ok, refunded: { amount, currency } | null }. 409 `withdrawal_closed` past the 14 days
   * or for a gift; 409 `no_subscription` without Family.
   */
  @PostMapping(Routes.BILLING_WITHDRAWAL)
  public ResponseEntity<Object> withdraw(HttpServletRequest request) {
    Auth.User user = CheckoutController.requireParent(request);
    requireOn();
    int parentId = (int) user.id();
    Lang lang = messages.lang();
    SubscriptionService.Withdrawn withdrawn;
    String planName;
    try {
      withdrawn = subscriptions.withdraw(parentId);
      planName = Catalog.planName(billing.catalog(), withdrawn.planId(), lang);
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
    return ok(Json.map(Fields.OK, true, Fields.REFUNDED, withdrawn.refunded() > 0 ? Json.map(Fields.AMOUNT, withdrawn.refunded(), Fields.CURRENCY, withdrawn.currency()) : null));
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
