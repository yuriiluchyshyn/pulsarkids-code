package com.pulsarkids.api.service.billing.stripe;

import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_PARENT;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_SIGNUP_OFFER;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_SIGNUP_PROMO;

import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.billing.BillingMode;
import com.stripe.exception.StripeException;
import com.stripe.model.Customer;
import com.stripe.param.CustomerCreateParams;
import com.stripe.param.CustomerRetrieveParams;
import com.stripe.param.CustomerUpdateParams;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The account's Stripe customer on each side (`wk_parents.stripe_customer_test|live`) — the only thing about billing
 * the database holds.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class StripeCustomers {
  private final ParentRepository parents;
  private final BillingService billing;
  private final TransactionTemplate tx;

  /** The account's customer on a side of Stripe, or null. */
  public String customerOf(int parentId, BillingMode mode) {
    return tx.execute((status) -> parents.findById(parentId).map((p) -> customerOf(p, mode)).orElse(null));
  }

  public static String customerOf(Parent parent, BillingMode mode) {
    return mode == BillingMode.LIVE ? parent.getStripeCustomerLive() : parent.getStripeCustomerTest();
  }

  public void keepCustomer(int parentId, BillingMode mode, String customerId) {
    tx.executeWithoutResult((status) -> parents.findById(parentId).ifPresent((parent) -> {
      if (mode == BillingMode.LIVE) parent.setStripeCustomerLive(customerId);
      else parent.setStripeCustomerTest(customerId);
      parents.save(parent);
    }));
  }

/**
   * The account's customer on a side of Stripe, made when it has none — with the parent's address (the invoices go
   * there), the language they pay in, and the codes they came with as found on the other side's customer.
   */
  public String ensureCustomer(int parentId, String email, Lang lang, BillingMode mode) throws StripeException {
    String id = customerOf(parentId, mode);
    if (id != null) return id;
    CustomerCreateParams.Builder params = CustomerCreateParams.builder()
        .setEmail(email)
        .addPreferredLocale(lang.wire())
        .putMetadata(META_PARENT, String.valueOf(parentId));
    // The codes the family came with go with it from the sandbox to real money.
    BillingMode other = mode == BillingMode.LIVE ? BillingMode.TEST : BillingMode.LIVE;
    String there = customerOf(parentId, other);
    if (there != null && billing.configured(other)) {
      try {
        Customer was = billing.client(other).v1().customers().retrieve(there, CustomerRetrieveParams.builder().build());
        if (was.getMetadata() != null) {
          for (String key : List.of(META_SIGNUP_OFFER, META_SIGNUP_PROMO)) if (was.getMetadata().get(key) != null) params.putMetadata(key, was.getMetadata().get(key));
        }
      } catch (StripeException err) {
        log.warn("[billing] codes of account {} not read on the {} side: {}", parentId, other.wire(), err.getMessage());
      }
    }
    Customer customer = billing.client(mode).v1().customers().create(params.build());
    keepCustomer(parentId, mode, customer.getId());
    return customer.getId();
  }

  /** Stripe's invoices and receipts follow the language the parent pays in now, not the one of the first payment. */
  public void speak(BillingMode mode, String customerId, Lang lang) throws StripeException {
    billing.client(mode).v1().customers().update(customerId, CustomerUpdateParams.builder().addPreferredLocale(lang.wire()).build());
  }

  /** The account's customer in the Stripe the paid mode uses, made when it has none; null — no such account. */
  public String customerFor(int parentId, Lang lang) throws StripeException {
    String email = tx.execute((status) -> parents.findById(parentId).map(Parent::getEmail).orElse(null));
    return email == null ? null : ensureCustomer(parentId, email, lang, billing.mode());
  }
}
