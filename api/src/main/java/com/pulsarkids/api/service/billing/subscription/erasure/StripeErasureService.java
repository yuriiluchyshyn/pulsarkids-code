package com.pulsarkids.api.service.billing.subscription.erasure;

import com.pulsarkids.api.core.billing.subscription.StripeThing;
import com.pulsarkids.api.service.billing.stripe.PlanCache;
import com.pulsarkids.api.service.billing.stripe.StripeCustomers;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.ACTIVE;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.DELETED;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.ENDED;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.GONE;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.SUBSCRIPTIONS_READ;

import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.stripe.exception.InvalidRequestException;
import com.stripe.exception.StripeException;
import com.stripe.model.Customer;
import com.stripe.model.Subscription;
import com.stripe.param.CustomerRetrieveParams;
import com.stripe.param.SubscriptionListParams;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/** An account deleted: its subscriptions and customers in Stripe go too. */
@Slf4j
@Service
@RequiredArgsConstructor
public class StripeErasureService {
  private static final String KEY_NOT_SET = "stripe_key_not_set";

  private final BillingService billing;
  private final PlanCache cache;
  private final StripeCustomers customers;

  /**
   * Ends at once, on both sides of Stripe, every subscription the account still has — called before the account is
   * deleted (by its parent or by the owner), or Stripe would go on charging a family that is no longer here. A side
   * whose key is not set cannot be reached: logged for the owner, and the deletion goes on. Stripe out of reach throws,
   * and the deletion is refused rather than leave a subscription with no account.
   */
  public void cancelAll(int parentId) throws StripeException {
    for (BillingMode mode : BillingMode.values()) {
      String customer = customers.customerOf(parentId, mode);
      if (customer == null) continue;
      if (!billing.configured(mode)) {
        log.error("[billing] account {} is deleted with customer {} on the {} side, whose key is not set: cancel its subscriptions in Stripe", parentId, customer, mode.wire());
        continue;
      }
      for (Subscription subscription : billing.client(mode).v1().subscriptions().list(SubscriptionListParams.builder().setCustomer(customer).setLimit(SUBSCRIPTIONS_READ).build()).getData()) {
        if (ENDED.contains(subscription.getStatus())) continue;
        try {
          billing.client(mode).v1().subscriptions().cancel(subscription.getId());
          log.info("[billing] subscription {} of deleted account {} cancelled", subscription.getId(), parentId);
        } catch (InvalidRequestException err) {
          log.warn("[billing] subscription {} of account {} not cancelled: {}", subscription.getId(), parentId, err.getMessage());
        }
      }
      cache.forget(customer);
    }
  }

  /** The account's subscriptions on both sides of Stripe, each asked of Stripe itself (an erasure's step shows them). */
  public List<StripeThing> subscriptionsOf(int parentId) {
    List<StripeThing> found = new ArrayList<>();
    for (BillingMode mode : BillingMode.values()) {
      String customer = customers.customerOf(parentId, mode);
      if (customer == null) continue;
      if (!billing.configured(mode)) {
        found.add(new StripeThing(mode.wire(), customer, null, KEY_NOT_SET));
        continue;
      }
      try {
        for (Subscription subscription : billing.client(mode).v1().subscriptions().list(SubscriptionListParams.builder().setCustomer(customer).setLimit(SUBSCRIPTIONS_READ).build()).getData()) {
          found.add(new StripeThing(mode.wire(), subscription.getId(), subscription.getStatus(), null));
        }
      } catch (InvalidRequestException err) {
        // The customer is gone: so are its subscriptions.
      } catch (StripeException err) {
        found.add(new StripeThing(mode.wire(), customer, null, err.getMessage()));
      }
    }
    return found;
  }

  /** The account's customers on both sides of Stripe, each asked of Stripe itself. */
  public List<StripeThing> customersOf(int parentId) {
    List<StripeThing> found = new ArrayList<>();
    for (BillingMode mode : BillingMode.values()) {
      String id = customers.customerOf(parentId, mode);
      if (id == null) continue;
      if (!billing.configured(mode)) {
        found.add(new StripeThing(mode.wire(), id, null, KEY_NOT_SET));
        continue;
      }
      try {
        Customer customer = billing.client(mode).v1().customers().retrieve(id, CustomerRetrieveParams.builder().build());
        found.add(new StripeThing(mode.wire(), id, Boolean.TRUE.equals(customer.getDeleted()) ? DELETED : ACTIVE, null));
      } catch (InvalidRequestException err) {
        found.add(new StripeThing(mode.wire(), id, GONE, null));
      } catch (StripeException err) {
        found.add(new StripeThing(mode.wire(), id, null, err.getMessage()));
      }
    }
    return found;
  }

  /**
   * An account is deleted: its Stripe customers go too, on each side of Stripe (the card, the address, the name).
   * Stripe keeps the invoices of a deleted customer — tax law asks for them. Answers how many customers were deleted;
   * a customer gone already counts as none.
   */
  public int deleteCustomers(int parentId) throws StripeException {
    int deleted = 0;
    for (BillingMode mode : BillingMode.values()) {
      String id = customers.customerOf(parentId, mode);
      if (id == null) continue;
      if (!billing.configured(mode)) {
        log.error("[billing] account {} is deleted with customer {} on the {} side, whose key is not set: delete it in Stripe", parentId, id, mode.wire());
        continue;
      }
      try {
        billing.client(mode).v1().customers().delete(id);
        log.info("[billing] customer {} of deleted account {} deleted", id, parentId);
        deleted++;
      } catch (InvalidRequestException err) {
        log.warn("[billing] customer {} of account {} not deleted: {}", id, parentId, err.getMessage());
      }
      cache.forget(id);
    }
    return deleted;
  }
}
