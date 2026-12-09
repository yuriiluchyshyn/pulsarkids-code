package com.pulsarkids.api.service.billing.consent;

import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.service.billing.stripe.PlanCache;
import com.stripe.exception.StripeException;
import com.stripe.model.Customer;
import com.stripe.model.checkout.Session;
import com.stripe.param.CustomerRetrieveParams;
import com.stripe.param.CustomerUpdateParams;
import com.stripe.param.SubscriptionUpdateParams;
import java.time.Instant;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * The parent's consent in the payment form (EU consumer law; Polish `ustawa o prawach konsumenta`): before the
 * order button may be pressed the parent ticks that they accept the terms and the privacy policy and ask for the
 * service to begin at once, knowing what that means for the 14 days to withdraw. The page tells it here
 * (`POST /api/billing/checkout/consent`) right before it confirms the payment with Stripe — the payment itself goes
 * from the browser to Stripe, so the server cannot hold it back. The evidence is Stripe's, never ours (the owner,
 * 2026-11-24): which terms (their day), when, in which language and for which Checkout Session is written on the
 * customer, and when the payment is completed onto the subscription (`terms_version`, `terms_accepted_at`), where a
 * dispute is answered.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ConsentService {
  public static final String META_TERMS = "terms_version";
  public static final String META_TERMS_AT = "terms_accepted_at";
  public static final String META_TERMS_LANG = "terms_lang";
  public static final String META_TERMS_SESSION = "terms_session";
  private static final String LIVE_SESSION = "cs_live_";

  private final BillingService billing;
  private final PlanCache cache;

  /** The side of Stripe a Checkout Session is of, by its id. */
  static BillingMode modeOfSession(String sessionId) {
    return sessionId.startsWith(LIVE_SESSION) ? BillingMode.LIVE : BillingMode.TEST;
  }

  /** What became of a consent told: kept, or why not. */
  public enum Recorded { KEPT, STRIPE_OFF, NOT_THEIRS }

  /** Keeps the consent to a session of this parent's on their Stripe customer; a session of someone else's is not theirs. */
  public Recorded record(int parentId, String sessionId, String termsVersion, Lang lang) throws StripeException {
    BillingMode mode = modeOfSession(sessionId);
    if (!billing.configured(mode)) return Recorded.STRIPE_OFF;
    Session session = billing.client(mode).v1().checkout().sessions().retrieve(sessionId);
    if (!String.valueOf(parentId).equals(session.getClientReferenceId()) || session.getCustomer() == null) return Recorded.NOT_THEIRS;
    // Ticked again (a payment refused, then tried once more): the latest terms and language are the ones agreed to.
    billing.client(mode).v1().customers().update(session.getCustomer(), CustomerUpdateParams.builder()
        .putMetadata(META_TERMS, termsVersion)
        .putMetadata(META_TERMS_AT, Instant.now().toString())
        .putMetadata(META_TERMS_LANG, lang.wire())
        .putMetadata(META_TERMS_SESSION, sessionId)
        .build());
    return Recorded.KEPT;
  }

  /** A completed payment: the consent its customer gave for it goes onto the subscription. A payment with none is logged for the owner. */
  public void completed(Session session) throws StripeException {
    if (session.getSubscription() == null || session.getId() == null || session.getCustomer() == null) return;
    BillingMode mode = BillingMode.ofLivemode(session.getLivemode());
    if (!billing.configured(mode)) return;
    Customer customer = billing.client(mode).v1().customers().retrieve(session.getCustomer(), CustomerRetrieveParams.builder().build());
    Map<String, String> meta = customer.getMetadata() == null ? Map.of() : customer.getMetadata();
    if (!session.getId().equals(meta.get(META_TERMS_SESSION)) || meta.get(META_TERMS) == null) {
      log.warn("[billing] checkout {} was completed with no consent recorded", session.getId());
      return;
    }
    billing.client(mode).v1().subscriptions().update(session.getSubscription(), SubscriptionUpdateParams.builder()
        .putMetadata(META_TERMS, meta.get(META_TERMS))
        .putMetadata(META_TERMS_AT, meta.getOrDefault(META_TERMS_AT, Instant.now().toString()))
        .build());
    cache.forget(session.getCustomer());
  }
}
