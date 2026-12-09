package com.pulsarkids.api.web.billing;
import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.http.Headers;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.model.billing.PlanChosen;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.account.AccountService;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.billing.consent.ConsentService;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.core.billing.subscription.Ended;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.core.billing.subscription.PaidFamily;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.core.billing.subscription.PlanOf;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.billing.subscription.events.StripeEventsService;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.marketing.analytics.AnalyticsService;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.marketing.analytics.ConversionsService;
import com.stripe.exception.EventDataObjectDeserializationException;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.Invoice;
import com.stripe.model.StripeObject;
import com.stripe.model.Subscription;
import com.stripe.model.checkout.Session;
import com.stripe.net.Webhook;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Stripe tells the API what happened (billing spec §6.5):
 *
 *   POST /api/billing/webhook   (Stripe's event; signed — `Stripe-Signature`)
 *
 * Only events signed with a webhook secret of either side of Stripe
 * (`STRIPE_WEBHOOK_SECRET` — the sandbox, `STRIPE_LIVE_WEBHOOK_SECRET` — real
 * money) are read; anything else is 400 `invalid_signature`. Each event is
 * handled on its own side, whichever the families pay through now. Handled (the same list as `WEBHOOK_EVENTS` of
 * `scripts/stripe-setup.mjs`):
 *
 * - `checkout.session.completed` — the subscription becomes the account's (`service/billing/subscription/`), and the consent
 *   given in the payment form is written on it (`ConsentService`);
 * - `customer.subscription.created|updated|deleted` — the account's plan follows its subscription;
 * - `invoice.paid` — a real payment is a purchase for Meta and Google Analytics;
 * - a paid Family's trial began / it ended — `trial_started` (+ Meta's `StartTrial`) / `subscription_cancelled` (`funnel`);
 * - a plan begun or changed — the family's greeting with what it opens (`PlanChosen`, `mail/service/letters/PlanWelcomeLetter`).
 *
 * Every letter about paying — the receipt, a renewal not paid, 3-D Secure, the trial ending, a refund — is Stripe's own;
 * the API sends none of them.
 *
 * Other events are acknowledged and left alone, so Stripe does not send them again. An event that could not be
 * handled because Stripe was out of reach answers 502, and Stripe sends it again later.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.BILLING_WEBHOOK)
public class StripeWebhookController extends ApiController {
  private static final String INVOICE_PAID = "invoice.paid";
  private static final String CHECKOUT_COMPLETED = "checkout.session.completed";
  private static final String SUBSCRIPTION_CREATED = "customer.subscription.created";
  private static final String SUBSCRIPTION_UPDATED = "customer.subscription.updated";
  private static final String SUBSCRIPTION_DELETED = "customer.subscription.deleted";
  private static final String PLAN = "plan:";
  private static final Set<String> SUBSCRIPTION_EVENTS = Set.of(SUBSCRIPTION_CREATED, SUBSCRIPTION_UPDATED, "customer.subscription.paused", "customer.subscription.resumed", SUBSCRIPTION_DELETED);

  private final AccountService accounts;
  private final ConversionsService conversions;
  private final AnalyticsService analytics;
  private final StripeEventsService stripeEvents;
  private final ConsentService consents;
  private final ApplicationEventPublisher events;
  /** The subscriptions whose trial or end was already told (Stripe may send an event again): told once while the API runs. */
  private final Set<String> told = java.util.concurrent.ConcurrentHashMap.newKeySet();

  @PostMapping
  public ResponseEntity<Object> receive(@RequestBody(required = false) String payload, @RequestHeader(name = Headers.STRIPE_SIGNATURE, required = false) String signature) {
    // Each side of Stripe signs with the secret of its own endpoint; an event is read with whichever it matches.
    List<String> secrets = Arrays.stream(BillingMode.values()).map(BillingService::webhookSecret).filter(Objects::nonNull).toList();
    if (secrets.isEmpty()) throw new HttpError(ApiError.BILLING_OFF);
    Event event = null;
    String refusal = null;
    for (String secret : secrets) {
      try {
        event = Webhook.constructEvent(payload == null ? "" : payload, signature == null ? "" : signature, secret);
        break;
      } catch (SignatureVerificationException | RuntimeException err) {
        refusal = err.getMessage();
      }
    }
    if (event == null) {
      log.warn("[billing] webhook refused: {}", refusal);
      throw new HttpError(ApiError.INVALID_SIGNATURE);
    }
    StripeObject object = objectOf(event);
    try {
      String type = event.getType();
      if (INVOICE_PAID.equals(type) && object instanceof Invoice invoice) {
        // A real payment (not a test one) is a purchase for Meta and Google Analytics (audit 2026-11-12, §1–2).
        if (Boolean.TRUE.equals(invoice.getLivemode()) && invoice.getAmountPaid() != null && invoice.getAmountPaid() > 0) {
          conversions.purchased(invoice.getId(), invoice.getCustomerEmail(), invoice.getAmountPaid(), invoice.getCurrency());
          analytics.purchased(invoice.getId(), invoice.getCustomerEmail(), invoice.getAmountPaid(), invoice.getCurrency());
        }
      } else if (CHECKOUT_COMPLETED.equals(type) && object instanceof Session session) {
        stripeEvents.checkoutCompleted(session);
        consents.completed(session);
      } else if (SUBSCRIPTION_EVENTS.contains(type) && object instanceof Subscription subscription) {
        stripeEvents.sync(subscription);
        // A Family set to end with its period has ended: the children it was to take with it go now, for good
        // (`StripeEventsService.endedBy`). Deleting again is harmless if Stripe sends the event twice.
        Ended ended = SUBSCRIPTION_DELETED.equals(type) ? stripeEvents.endedBy(subscription) : null;
        if (ended != null) {
          int gone = accounts.deleteChildren(ended.parentId(), ended.childrenToRemove());
          log.info("[billing] Family of account {} ended ({}): {} children deleted", ended.parentId(), ended.then().wire(), gone);
        }
        // A Family that went down to a lower plan: the children it has no room for go now.
        Ended moved = SUBSCRIPTION_UPDATED.equals(type) ? stripeEvents.movedBy(subscription) : null;
        if (moved != null) {
          int gone = accounts.deleteChildren(moved.parentId(), moved.childrenToRemove());
          stripeEvents.settled(subscription);
          log.info("[billing] account {} is on a lower plan now: {} children deleted", moved.parentId(), gone);
        }
        funnel(type, subscription);
        greet(type, event, subscription);
      }
    } catch (StripeException err) {
      // Stripe sends the event again later: answer that it did not land.
      log.error("[billing] event {} not handled: {}", event.getId(), err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
    return ok(Json.map(BillingFields.RECEIVED, true));
  }

  /**
   * The funnel's server events (`docs/specs/features/funnel-events.feature`): a trial of a paid Family began
   * (`trial_started` for Google Analytics, `StartTrial` for Meta), or a paid Family ended (`subscription_cancelled`).
   * Live money only; gifts (founders, codes, the owner's months) and Basic are not counted.
   */
  private void funnel(String type, Subscription subscription) {
    boolean started = SUBSCRIPTION_CREATED.equals(type) && PlanOf.inTrial(subscription);
    boolean ended = SUBSCRIPTION_DELETED.equals(type);
    if (!started && !ended) return;
    if (!told.add(type + ":" + subscription.getId())) return;
    PaidFamily family;
    try {
      family = stripeEvents.paidFamily(subscription);
    } catch (StripeException | RuntimeException err) {
      // Counting never holds up a webhook: the event is taken, only its count is lost.
      log.warn("[billing] funnel event of {} not counted: {}", subscription.getId(), err.getMessage());
      return;
    }
    if (family == null) return;
    String email = accounts.emailOf(family.parentId());
    if (started) {
      analytics.trialStarted(email, family.period());
      conversions.trialStarted(subscription.getId(), email);
    } else {
      analytics.subscriptionCancelled(email, family.period(), family.reason());
    }
  }

  /**
   * A plan begun or changed: the mail side greets the family with what it opens (`PlanChosen`). Once per subscription
   * and plan while the API runs (Stripe may send an event again). A greeting never holds up the webhook.
   */
  private void greet(String type, Event event, Subscription subscription) {
    if (!SUBSCRIPTION_CREATED.equals(type) && !SUBSCRIPTION_UPDATED.equals(type)) return;
    PlanChosen chosen;
    try {
      chosen = stripeEvents.chosen(subscription, event.getData() == null ? null : event.getData().getPreviousAttributes(), SUBSCRIPTION_CREATED.equals(type));
    } catch (StripeException | RuntimeException err) {
      log.error("[billing] the plan of {} not greeted: {}", subscription.getId(), err.getMessage());
      return;
    }
    if (chosen != null && told.add(PLAN + subscription.getId() + ":" + chosen.tier().wire())) events.publishEvent(chosen);
  }

  /** The event's object — also when it was written by another API version than the library's. */
  private StripeObject objectOf(Event event) {
    try {
      return event.getDataObjectDeserializer().getObject().orElse(event.getDataObjectDeserializer().deserializeUnsafe());
    } catch (EventDataObjectDeserializationException err) {
      log.error("[billing] event {} not read: {}", event.getId(), err.getMessage());
      return null;
    }
  }
}
