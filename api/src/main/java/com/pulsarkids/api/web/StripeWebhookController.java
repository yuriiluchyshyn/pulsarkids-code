package com.pulsarkids.api.web;
import com.pulsarkids.api.http.Headers;
import com.pulsarkids.api.http.ApiController;

import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.model.AfterCancel;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.BillingMode;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.AccountService;
import com.pulsarkids.api.service.BillingService;
import com.pulsarkids.api.service.ConsentService;
import com.pulsarkids.api.service.AnalyticsService;
import com.pulsarkids.api.service.ConversionsService;
import com.pulsarkids.api.service.SubscriptionService;
import com.stripe.exception.StripeException;
import com.stripe.model.Subscription;
import com.stripe.model.checkout.Session;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import com.stripe.exception.EventDataObjectDeserializationException;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.model.Invoice;
import com.stripe.model.StripeObject;
import com.stripe.net.Webhook;
import lombok.RequiredArgsConstructor;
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
 * - `checkout.session.completed` — the subscription becomes the account's (`SubscriptionService`), and the consent
 *   given in the payment form is written on it (`ConsentService`);
 * - `customer.subscription.created|updated|deleted` — the account's plan follows its subscription;
 * - `invoice.paid` — a real payment is a purchase for Meta and Google Analytics.
 *
 * Every letter about paying — the receipt, a renewal not paid, 3-D Secure, the trial ending, a refund — is Stripe's own
 *; the API sends none.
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
  private static final String SUBSCRIPTION_DELETED = "customer.subscription.deleted";
  private static final Set<String> SUBSCRIPTION_EVENTS = Set.of("customer.subscription.created", "customer.subscription.updated", "customer.subscription.paused", "customer.subscription.resumed", SUBSCRIPTION_DELETED);

  private final AccountService accounts;
  private final ConversionsService conversions;
  private final AnalyticsService analytics;
  private final SubscriptionService subscriptions;
  private final ConsentService consents;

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
        subscriptions.checkoutCompleted(session);
        consents.completed(session);
      } else if (SUBSCRIPTION_EVENTS.contains(type) && object instanceof Subscription subscription) {
        subscriptions.sync(subscription);
        // A Family set to end with its period has ended: the children it was to take with it go now, for good
        // (`SubscriptionService.endedBy`). Deleting again is harmless if Stripe sends the event twice.
        SubscriptionService.Ended ended = SUBSCRIPTION_DELETED.equals(type) ? subscriptions.endedBy(subscription) : null;
        if (ended != null) {
          int gone = accounts.deleteChildren(ended.parentId(), ended.then() == AfterCancel.NONE ? null : ended.childrenToRemove());
          log.info("[billing] Family of account {} ended ({}): {} children deleted", ended.parentId(), ended.then().wire(), gone);
        }
      }
    } catch (StripeException err) {
      // Stripe sends the event again later: answer that it did not land.
      log.error("[billing] event {} not handled: {}", event.getId(), err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
    return ok(Json.map(Fields.RECEIVED, true));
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
