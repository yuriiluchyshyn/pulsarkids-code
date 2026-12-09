package com.pulsarkids.api.service.billing.subscription.payment;

import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.core.billing.subscription.BillingAddress;
import com.pulsarkids.api.service.billing.subscription.CurrentPlanService;
import com.pulsarkids.api.core.billing.subscription.Plan;
import com.pulsarkids.api.service.billing.stripe.PlanCache;
import com.pulsarkids.api.service.billing.stripe.StripeCustomers;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.EXPAND_LATEST_INVOICE;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.OVERDUE;

import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.plans.Access;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.stripe.exception.CardException;
import com.stripe.exception.StripeException;
import com.stripe.model.Customer;
import com.stripe.model.Invoice;
import com.stripe.model.PaymentMethod;
import com.stripe.model.SetupIntent;
import com.stripe.model.Subscription;
import com.stripe.param.CustomerRetrieveParams;
import com.stripe.param.CustomerUpdateParams;
import com.stripe.param.InvoiceListParams;
import com.stripe.param.InvoicePayParams;
import com.stripe.param.PaymentMethodListParams;
import com.stripe.param.PaymentMethodUpdateParams;
import com.stripe.param.SetupIntentCreateParams;
import com.stripe.param.SubscriptionRetrieveParams;
import com.stripe.param.SubscriptionUpdateParams;
import com.stripe.param.checkout.SessionCreateParams;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/** How a family pays: Stripe's portal, the invoices, the billing address and the cards. */
@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentDetailsService {
  /** How many cards of an account are read; a family keeps a few at most. */
  private static final long CARDS_READ = 20;
  /** How many invoices the cabinet lists. */
  private static final long INVOICES_SHOWN = 24;
  private static final String OPEN = "open";

  private final BillingService billing;
  private final CurrentPlanService currentPlans;
  private final PlanCache cache;
  private final StripeCustomers customers;

  /** Stripe's customer portal: the card, the invoices. With `cardOnly` it opens straight at changing the card, and comes back to `returnUrl` when that is done. */
  public String portal(int parentId, String returnUrl, boolean cardOnly, Lang lang) throws StripeException {
    String customer = customers.customerOf(parentId, billing.mode());
    if (customer == null) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    com.stripe.param.billingportal.SessionCreateParams.Builder params = com.stripe.param.billingportal.SessionCreateParams.builder()
        .setCustomer(customer)
        // In the cabinet's language; Stripe has no Ukrainian — there it guesses by the browser.
        .setLocale(lang == Lang.EN ? com.stripe.param.billingportal.SessionCreateParams.Locale.EN
            : lang == Lang.PL ? com.stripe.param.billingportal.SessionCreateParams.Locale.PL
            : com.stripe.param.billingportal.SessionCreateParams.Locale.AUTO)
        .setReturnUrl(returnUrl);
    if (cardOnly) {
      params.setFlowData(com.stripe.param.billingportal.SessionCreateParams.FlowData.builder()
          .setType(com.stripe.param.billingportal.SessionCreateParams.FlowData.Type.PAYMENT_METHOD_UPDATE)
          .setAfterCompletion(com.stripe.param.billingportal.SessionCreateParams.FlowData.AfterCompletion.builder()
              .setType(com.stripe.param.billingportal.SessionCreateParams.FlowData.AfterCompletion.Type.REDIRECT)
              .setRedirect(com.stripe.param.billingportal.SessionCreateParams.FlowData.AfterCompletion.Redirect.builder().setReturnUrl(returnUrl).build())
              .build())
          .build());
    }
    return billing.client().v1().billingPortal().sessions().create(params.build()).getUrl();
  }

  /**
   * What the cabinet's «Підписка» shows besides the plan: the cards of the account (their brand, last four digits
   * and expiry — never the number), the one the subscription is paid with marked `isDefault` and listed first, and the
   * latest invoices, newest first, with their pages and PDFs — all Stripe's. `card` is the default card alone;
   * `address` — the billing address on the Stripe customer (the payment's form writes it there), or null.
   */
  public Map<String, Object> details(int parentId) throws StripeException {
    Plan plan = currentPlans.plan(parentId);
    if (plan.customerId() == null) return Json.map(BillingFields.CARD, null, BillingFields.CARDS, List.of(), BillingFields.INVOICES, List.of(), BillingFields.ADDRESS, null);

    String chosen = defaultCardOf(plan);
    List<PaymentMethod> methods = new ArrayList<>(cardsOf(plan.customerId()));
    methods.sort(Comparator.comparing((PaymentMethod m) -> !m.getId().equals(chosen)).thenComparing(PaymentMethod::getCreated, Comparator.nullsLast(Comparator.reverseOrder())));
    List<Object> cards = new ArrayList<>();
    Object card = null;
    for (PaymentMethod method : methods) {
      Map<String, Object> one = Json.map(
          Fields.ID, method.getId(),
          BillingFields.BRAND, method.getCard().getBrand(),
          BillingFields.LAST4, method.getCard().getLast4(),
          BillingFields.EXP_MONTH, method.getCard().getExpMonth(),
          BillingFields.EXP_YEAR, method.getCard().getExpYear(),
          BillingFields.IS_DEFAULT, method.getId().equals(chosen));
      if (method.getId().equals(chosen)) card = one;
      cards.add(one);
    }

    List<Object> invoices = new ArrayList<>();
    for (Invoice invoice : billing.client().v1().invoices().list(InvoiceListParams.builder().setCustomer(plan.customerId()).setLimit(INVOICES_SHOWN).build()).getData()) {
      // A draft is not one yet; an invoice of nothing (Basic, a gift, a trial's start) is no payment to show.
      if ("draft".equals(invoice.getStatus()) || invoice.getTotal() == null || invoice.getTotal() == 0) continue;
      long amount = "paid".equals(invoice.getStatus()) && invoice.getAmountPaid() != null ? invoice.getAmountPaid() : invoice.getTotal();
      invoices.add(Json.map(
          Fields.ID, invoice.getId(),
          BillingFields.NUMBER, invoice.getNumber(),
          Fields.CREATED, Json.iso(invoice.getCreated() == null ? null : Instant.ofEpochSecond(invoice.getCreated())),
          Fields.AMOUNT, amount,
          Fields.CURRENCY, invoice.getCurrency(),
          Fields.STATUS, invoice.getStatus(),
          BillingFields.HOSTED_URL, invoice.getHostedInvoiceUrl(),
          BillingFields.PDF_URL, invoice.getInvoicePdf()));
    }
    Customer customer = billing.client().v1().customers().retrieve(plan.customerId(), CustomerRetrieveParams.builder().build());
    return Json.map(BillingFields.CARD, card, BillingFields.CARDS, cards, BillingFields.INVOICES, invoices, BillingFields.ADDRESS, addressOf(customer));
  }

  /** The billing address of a customer as the cabinet shows it; null when Stripe has none (no line, no country). */
  private static Map<String, Object> addressOf(Customer customer) {
    com.stripe.model.Address address = customer.getAddress();
    if (address == null || (address.getLine1() == null && address.getCountry() == null)) return null;
    return Json.map(
        Fields.NAME, customer.getName(),
        BillingFields.LINE1, address.getLine1(),
        BillingFields.LINE2, address.getLine2(),
        BillingFields.CITY, address.getCity(),
        Fields.STATE, address.getState(),
        BillingFields.POSTAL_CODE, address.getPostalCode(),
        Fields.COUNTRY, address.getCountry());
  }

  /**
   * The billing address changed in the cabinet: on the Stripe customer — the next invoices and
   * their tax are made with it — and on each of its cards, whose billing details carry the address too.
   */
  /** False — the account has no Stripe customer yet (no plan chosen): the caller refuses. */
  public boolean setAddress(int parentId, BillingAddress address) throws StripeException {
    Plan plan = currentPlans.plan(parentId);
    if (plan.customerId() == null) return false;
    billing.client().v1().customers().update(plan.customerId(), CustomerUpdateParams.builder()
        .setName(address.name())
        .setAddress(CustomerUpdateParams.Address.builder()
            .setLine1(address.line1())
            .setLine2(address.line2() == null ? "" : address.line2())
            .setCity(address.city() == null ? "" : address.city())
            .setState(address.state() == null ? "" : address.state())
            .setPostalCode(address.postalCode() == null ? "" : address.postalCode())
            .setCountry(address.country())
            .build())
        .build());
    for (PaymentMethod method : cardsOf(plan.customerId())) {
      billing.client().v1().paymentMethods().update(method.getId(), PaymentMethodUpdateParams.builder()
          .setBillingDetails(PaymentMethodUpdateParams.BillingDetails.builder()
              .setName(address.name())
              .setAddress(PaymentMethodUpdateParams.BillingDetails.Address.builder()
                  .setLine1(address.line1())
                  .setLine2(address.line2() == null ? "" : address.line2())
                  .setCity(address.city() == null ? "" : address.city())
                  .setState(address.state() == null ? "" : address.state())
                  .setPostalCode(address.postalCode() == null ? "" : address.postalCode())
                  .setCountry(address.country())
                  .build())
              .build())
          .build());
    }
    cache.forget(plan.customerId());
    return true;
  }

  /** The cards the customer keeps in Stripe. */
  private List<PaymentMethod> cardsOf(String customerId) throws StripeException {
    return billing.client().v1().paymentMethods().list(PaymentMethodListParams.builder()
        .setCustomer(customerId)
        .setType(PaymentMethodListParams.Type.CARD)
        .setLimit(CARDS_READ)
        .build()).getData().stream().filter((method) -> method.getCard() != null).toList();
  }

  /** The id of the card the account pays with: the subscription's own, else the customer's default; null — none. */
  private String defaultCardOf(Plan plan) throws StripeException {
    if (plan.subscriptionId() != null) {
      String own = billing.client().v1().subscriptions().retrieve(plan.subscriptionId()).getDefaultPaymentMethod();
      if (own != null) return own;
    }
    Customer customer = billing.client().v1().customers().retrieve(plan.customerId(), CustomerRetrieveParams.builder().build());
    return customer.getInvoiceSettings() == null ? null : customer.getInvoiceSettings().getDefaultPaymentMethod();
  }

  /** A card of this account's customer, or 404 `card_not_found` — never another customer's. */
  private PaymentMethod ownCard(String customerId, String id) throws StripeException {
    if (id == null || id.isBlank()) throw new HttpError(ApiError.CARD_NOT_FOUND);
    return cardsOf(customerId).stream().filter((method) -> method.getId().equals(id)).findFirst().orElseThrow(() -> new HttpError(ApiError.CARD_NOT_FOUND));
  }

  /**
   * A new card is added in the cabinet with Stripe's own fields: a SetupIntent of the customer (off-session use — the
   * subscription charges it later) whose secret the page confirms. The card number never reaches the API.
   */
  public String setupCard(int parentId) throws StripeException {
    String customer = customers.customerOf(parentId, billing.mode());
    if (customer == null) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    SetupIntent intent = billing.client().v1().setupIntents().create(SetupIntentCreateParams.builder()
        .setCustomer(customer)
        .addPaymentMethodType("card")
        .setUsage(SetupIntentCreateParams.Usage.OFF_SESSION)
        .build());
    return intent.getClientSecret();
  }

  /**
   * The card the subscription — and every invoice of the customer — is paid with from now on. A subscription whose
   * renewal was not paid (`past_due`, `unpaid`) pays its open invoice with it at once, instead of waiting for Stripe's
   * next attempt; a card refused again leaves it as it was (the cabinet still shows the warning).
   */
  public void makeDefaultCard(int parentId, String id) throws StripeException {
    Plan plan = currentPlans.plan(parentId);
    if (plan.customerId() == null) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    String card = ownCard(plan.customerId(), id).getId();
    setDefault(plan, card);
    if (plan.subscriptionId() != null && OVERDUE.contains(plan.status())) payOverdue(plan, card);
    cache.forget(plan.customerId());
  }

  private void payOverdue(Plan plan, String card) throws StripeException {
    Subscription subscription = billing.client().v1().subscriptions().retrieve(plan.subscriptionId(),
        SubscriptionRetrieveParams.builder().addExpand(EXPAND_LATEST_INVOICE).build());
    Invoice invoice = subscription.getLatestInvoiceObject();
    if (invoice == null || !OPEN.equals(invoice.getStatus())) return;
    try {
      billing.client().v1().invoices().pay(invoice.getId(), InvoicePayParams.builder().setPaymentMethod(card).build());
    } catch (CardException err) {
      log.warn("[billing] overdue invoice {} of customer {} refused again: {}", invoice.getId(), plan.customerId(), err.getMessage());
    }
  }

  private void setDefault(Plan plan, String id) throws StripeException {
    billing.client().v1().customers().update(plan.customerId(), CustomerUpdateParams.builder()
        .setInvoiceSettings(CustomerUpdateParams.InvoiceSettings.builder().setDefaultPaymentMethod(id).build())
        .build());
    if (plan.subscriptionId() != null) {
      billing.client().v1().subscriptions().update(plan.subscriptionId(), SubscriptionUpdateParams.builder().setDefaultPaymentMethod(id).build());
    }
  }

  /**
   * A card taken off the account. The last one stays while there is a paid subscription to pay (409 `card_required`);
   * taking off the card it is paid with makes the newest of the others the default first.
   */
  public void removeCard(int parentId, String id) throws StripeException {
    Plan plan = currentPlans.plan(parentId);
    if (plan.customerId() == null) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    PaymentMethod card = ownCard(plan.customerId(), id);
    List<PaymentMethod> others = cardsOf(plan.customerId()).stream().filter((method) -> !method.getId().equals(card.getId())).toList();
    if (others.isEmpty() && plan.access() == Access.FAMILY) throw new HttpError(ApiError.CARD_REQUIRED);
    if (card.getId().equals(defaultCardOf(plan)) && !others.isEmpty()) {
      setDefault(plan, others.stream().max(Comparator.comparing(PaymentMethod::getCreated, Comparator.nullsFirst(Comparator.naturalOrder()))).orElseThrow().getId());
    }
    billing.client().v1().paymentMethods().detach(card.getId());
  }
}
