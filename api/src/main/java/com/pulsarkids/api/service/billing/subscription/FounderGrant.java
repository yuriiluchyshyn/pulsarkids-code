package com.pulsarkids.api.service.billing.subscription;

import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.core.billing.subscription.PlanOf;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.service.billing.stripe.PlanCache;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.service.billing.stripe.StripeCustomers;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.service.billing.stripe.StripeSubscriptions;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.FOUNDER_COUPON;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_PARENT;

import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.service.billing.stripe.StripeWords;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.stripe.exception.StripeException;
import com.stripe.model.Discount;
import com.stripe.model.Subscription;
import com.stripe.param.SubscriptionCreateParams;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

/** The founders — accounts made before paying was first switched on — get Family for nothing, for ever, once. */
@Slf4j
@Component
@RequiredArgsConstructor
public class FounderGrant {
  private final ParentRepository parents;
  private final BillingService billing;
  private final CatalogService catalogs;
  private final SettingsService siteSettings;
  private final TransactionTemplate tx;
  private final PlanCache cache;
  private final StripeCustomers customers;
  private final StripeSubscriptions stripeSubscriptions;

  /** Made before paying was first switched on (`SettingsService.paidSince`). */
  boolean founder(int parentId) {
    Instant since = siteSettings.paidSince();
    if (since == null) return false;
    return Boolean.TRUE.equals(tx.execute((status) -> parents.findById(parentId).map((p) -> p.getCreatedAt() != null && p.getCreatedAt().isBefore(since)).orElse(false)));
  }

  /**
   * One founder's Family for nothing — a subscription with `FOUNDER_100_FOREVER` in the region of their country,
   * yearly, the children the plan includes; the Basic it replaces ends. Nothing when the account has Family already.
   * Answers whether it was given.
   */
  public boolean grantFounder(int parentId) {
    BillingMode mode = billing.mode();
    Parent parent = tx.execute((status) -> parents.findById(parentId).orElse(null));
    if (parent == null || !billing.configured(mode)) return false;
    try {
      if (cache.read(parentId).held()) return false;
      Catalog.View view = catalogs.catalog(mode);
      String planId = CatalogProducts.paidPlanId(view);
      Catalog.OrderResult result = planId == null ? null : Catalog.order(view, planId, PlanOf.regionOf(view, parent.getCountry()), BillingPeriod.YEAR, CatalogProducts.childrenIncluded(view, planId));
      if (result == null || result.order() == null) return false;
      Lang lang = Wire.of(Lang.class, parent.getLang());
      if (lang == null) lang = Lang.FALLBACK;
      String customer = customers.ensureCustomer(parentId, parent.getEmail(), lang, mode);
      Subscription made = billing.client(mode).v1().subscriptions().create(SubscriptionCreateParams.builder()
          .setCustomer(customer)
          .addItem(SubscriptionCreateParams.Item.builder().setPrice(result.order().planPriceId()).setQuantity(1L).build())
          .addDiscount(SubscriptionCreateParams.Discount.builder().setCoupon(FOUNDER_COUPON).build())
          .putMetadata(META_PARENT, String.valueOf(parentId))
          .putMetadata(StripeWords.META_LANG, lang.wire())
          .build());
      stripeSubscriptions.endOthers(mode, customer, made.getId());
      return true;
    } catch (StripeException err) {
      log.error("[billing] founder's Family not given to account {}: {}", parentId, err.getMessage());
      return false;
    }
  }
}
