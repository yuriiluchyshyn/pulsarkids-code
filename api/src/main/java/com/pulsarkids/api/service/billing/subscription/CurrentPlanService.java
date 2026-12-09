package com.pulsarkids.api.service.billing.subscription;

import com.pulsarkids.api.core.billing.subscription.Plan;
import com.pulsarkids.api.service.billing.stripe.PlanCache;
import com.pulsarkids.api.service.billing.stripe.StripeSubscriptions;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.plans.Access;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.stripe.exception.StripeException;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The plan of an account on the side families pay through now: read from Stripe, with the free plan begun and a
 * founder's Family given on the first visit.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CurrentPlanService {
  private final ParentRepository parents;
  private final BillingService billing;
  private final SettingsService siteSettings;
  private final TransactionTemplate tx;
  private final FounderGrant founders;
  private final PlanCache cache;
  private final StripeSubscriptions stripeSubscriptions;

  /**
   * What the account has on the side the families pay through now. A founder — made before paying was first switched
   * on — who has no Family there yet is given it now, once (`grantFounder`): on their first visit after the switch, on
   * the side the owner chose.
   */
  public Plan plan(int parentId) throws StripeException {
    Plan plan = cache.read(parentId);
    if (!plan.held() && !plan.byOwner() && siteSettings.paidModeOn() && founders.founder(parentId) && foundersTried.add(billing.mode().wire() + ":" + parentId) && founders.grantFounder(parentId)) {
      plan = cache.read(parentId);
    }
    if (plan.access() == Access.NONE && siteSettings.paidModeOn() && freeTried.add(billing.mode().wire() + ":" + parentId) && beginFree(parentId)) plan = cache.read(parentId);
    return plan;
  }

  /** The founders already tried on a side, so a failure is not tried on every request (a restart tries again). */
  private final Set<String> foundersTried = ConcurrentHashMap.newKeySet();

  /** The accounts already given the free plan on a side: one try per run. */
  private final Set<String> freeTried = ConcurrentHashMap.newKeySet();

  /** Everyone is on the free plan from the first visit: a subscription of its price of nothing. False — Stripe refused; nothing chosen has the same rights. */
  private boolean beginFree(int parentId) {
    Parent parent = tx.execute((status) -> parents.findById(parentId).orElse(null));
    if (parent == null || !billing.configured()) return false;
    Lang lang = Wire.of(Lang.class, parent.getLang());
    try {
      return stripeSubscriptions.makeZero(parentId, parent.getEmail(), parent.getCountry(), lang == null ? Lang.FALLBACK : lang, PlanTier.FREE, Map.of()) != null;
    } catch (StripeException err) {
      log.error("[billing] the free plan not begun for account {}: {}", parentId, err.getMessage());
      return false;
    }
  }

  /** The account's plan, or 502 `billing_unreachable` when Stripe cannot be asked. */
  public Plan planOrFail(int parentId) {
    try {
      return plan(parentId);
    } catch (StripeException err) {
      log.error("[billing] plan of account {} not read: {}", parentId, err.getMessage());
      throw new HttpError(ApiError.BILLING_UNREACHABLE);
    }
  }

  /**
   * Which showcase an account sees (`ShowcaseAudience`): no plan or Basic — newcomers; any paid plan, a gift too —
   * members. Stripe out of reach: newcomers, the everyday offers of a new subscription.
   */
  public com.pulsarkids.api.model.marketing.ShowcaseAudience audienceOf(int parentId) {
    try {
      return com.pulsarkids.api.model.marketing.ShowcaseAudience.of(plan(parentId).access());
    } catch (StripeException | RuntimeException err) {
      log.warn("[billing] audience of account {} not read: {}", parentId, err.getMessage());
      return com.pulsarkids.api.model.marketing.ShowcaseAudience.NEWCOMERS;
    }
  }

  /** The plan's Family subscription, or 409 `no_subscription`. */
  public Plan familyOrFail(int parentId) {
    Plan plan = planOrFail(parentId);
    if (!plan.held() || plan.subscriptionId() == null) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    return plan;
  }

  /** Whether the account is on the free plan for sure: Stripe out of reach is «no». */
  public boolean onFree(int parentId) {
    try {
      Access access = cache.read(parentId).access();
      return access == Access.FREE || access == Access.NONE;
    } catch (StripeException err) {
      log.error("[billing] plan of account {} not read: {}", parentId, err.getMessage());
      return false;
    }
  }
}
