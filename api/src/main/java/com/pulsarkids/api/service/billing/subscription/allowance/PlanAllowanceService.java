package com.pulsarkids.api.service.billing.subscription.allowance;

import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.core.billing.subscription.Allowance;
import com.pulsarkids.api.service.billing.subscription.CurrentPlanService;
import com.pulsarkids.api.core.billing.subscription.PaymentSchedule;
import com.pulsarkids.api.core.billing.subscription.Plan;
import com.pulsarkids.api.service.billing.stripe.PlanCache;
import com.pulsarkids.api.service.billing.subscription.cancel.CancellationService;
import com.pulsarkids.api.service.billing.stripe.BillingStatusService;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.content.GameIndex;
import com.pulsarkids.api.core.perks.PlanPerks;
import com.pulsarkids.api.core.plans.PlanRights;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.model.Defaults;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.plans.Access;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.plans.PlansService;
import com.stripe.exception.StripeException;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * What the plan lets an account do (children, goals, screen time, progress, the games), and the plan as the cabinet
 * shows it.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PlanAllowanceService implements PlanPerks {
  private final ParentRepository parents;
  private final ChildRepository childProfiles;
  private final BillingService billing;
  private final BillingStatusService billingStatus;
  private final CatalogService catalogs;
  private final SettingsService siteSettings;
  private final TransactionTemplate tx;
  private final PlansService planRights;
  private final CurrentPlanService currentPlans;
  private final PlanCache cache;

  public Allowance allowanceOf(int parentId) {
    if (!siteSettings.paidModeOn() || !billing.configured()) return Allowance.UNLIMITED;
    Plan plan;
    try {
      plan = currentPlans.plan(parentId);
    } catch (StripeException err) {
      // Stripe out of reach: what it said last, or no limits rather than a family held back by an outage.
      log.error("[billing] plan of account {} not read: {}", parentId, err.getMessage());
      plan = cache.lastKnown(parentId);
      if (plan == null) return Allowance.UNLIMITED;
    }
    PlanTier tier = plan.access().tier();
    // A demo's first week (the reverse trial): Basic's rights — every game — on no subscription, then the free plan's.
    Instant demoUntil = tier == PlanTier.FREE ? demoFullGamesUntil(parentId) : null;
    PlanRights rights = planRights.of(demoUntil != null ? PlanTier.BASIC : tier);
    Integer children = rights.unlimitedChildren() ? null : plan.held() && plan.children() != null ? plan.children() : Integer.valueOf(rights.childrenIncluded());
    int minutes = rights.timeControl() ? 0 : rights.dailyMinutes() == null ? Defaults.FREE_DAILY_MINUTES : rights.dailyMinutes();
    return new Allowance(children, rights.familyGoals(), rights.timeControl(), minutes, rights.progress(), rights, demoUntil);
  }

  /**
   * Until when a demo not yet confirmed has every game: `Defaults.DEMO_FULL_GAMES_DAYS` from its start; null — the
   * account is confirmed, the week is over, or there is no such account. Confirming the address does not carry the week on.
   */
  private Instant demoFullGamesUntil(int parentId) {
    Parent parent = tx.execute((status) -> parents.findById(parentId).orElse(null));
    return demoFullGamesUntil(parent, Instant.now());
  }

  /** The same for an account already read; `now` — the moment asked of. */
  public static Instant demoFullGamesUntil(Parent parent, Instant now) {
    Instant until = demoWeekEnd(parent);
    return until != null && now.isBefore(until) ? until : null;
  }

  /** When a demo not yet confirmed has (or had) its every-game week end, past or not; null — confirmed or unknown. */
  public static Instant demoWeekEnd(Parent parent) {
    if (parent == null || parent.isConfirmed() || parent.getCreatedAt() == null) return null;
    return parent.getCreatedAt().plus(Duration.ofDays(Defaults.DEMO_FULL_GAMES_DAYS));
  }

  /** What the account's state tells the game of a demo's first week: the moment it ends, or null (paid mode off — nothing is limited). */
  public Instant demoFullGamesUntilOf(Parent parent) {
    if (!siteSettings.paidModeOn() || !billing.configured()) return null;
    return demoFullGamesUntil(parent, Instant.now());
  }

  @Override
  public boolean progress(int parentId) {
    return allowanceOf(parentId).progress();
  }

  @Override
  public boolean open(int parentId, String gameId) {
    return allowanceOf(parentId).open(gameId);
  }

  /** How many child profiles the account may have, or null for no limit. */
  public Integer childLimit(int parentId) {
    return allowanceOf(parentId).children();
  }

  /**
   * Whether there are more child profiles than the plan has room for — after a switch to Basic, a subscription that
   * ended, a change the owner made in Stripe. Then the children's accounts are paused until the parents add places
   * or remove the children that do not fit.
   */
  public boolean overLimit(int parentId) {
    Integer limit = allowanceOf(parentId).children();
    return limit != null && tx.execute((status) -> childProfiles.countByParentId(parentId)) > limit;
  }

  /**
   * What the clients are told of the plan's room, next to the save: how many children it has room for (null — any),
   * how many there are, whether the children are paused for it, and whether the child's time runs whenever the
   * child's account is open (Basic) and not only while the child plays (Family).
   */
  public Map<String, Object> limitsOf(int parentId) {
    Allowance allowance = allowanceOf(parentId);
    long profiles = tx.execute((status) -> childProfiles.countByParentId(parentId));
    return Json.map(
        Fields.CHILDREN, allowance.children(),
        BillingFields.PROFILES, profiles,
        Fields.BLOCKED, allowance.children() != null && profiles > allowance.children(),
        BillingFields.OPEN_CLOCK, !allowance.screenTime(),
        // What the plan opens (null — nothing is limited) and the games closed in it.
        BillingFields.RIGHTS, allowance.rights() == null ? null : allowance.rights().view(),
        BillingFields.CLOSED_GAMES, allowance.rights() == null ? List.of() : GameIndex.ids().stream().filter((id) -> !allowance.open(id)).toList(),
        // Said to the parents under a closed game.
        BillingFields.PLAN_NAME, allowance.rights() == null ? null : planNames(allowance.rights().tier()));
  }

  /**
   * What the parent's game and cabinet are told: whether the paid mode is on, what the account has, whether it must
   * choose a plan now, its Family subscription, and a gift (why Family costs nothing).
   */
  public Map<String, Object> stateOf(int parentId) {
    // The paid mode off: nothing of paying exists for the clients — no plan, no gift, nothing to choose.
    if (!siteSettings.paidModeOn() || !billing.configured()) return Json.map(Fields.PAID_MODE, false, BillingFields.ACCESS, Access.NONE.wire(), BillingFields.MUST_CHOOSE, false, Fields.PLAN, null, BillingFields.GIFT, null);
    Plan plan = currentPlans.planOrFail(parentId);
    PaymentSchedule.Payments next = plan.customerId() == null ? null : cache.nextPayments(plan);
    return Json.map(
        Fields.PAID_MODE, true,
        // Stripe.js's key of the side the owner chose — the page loads it ahead of a payment.
        BillingFields.PUBLISHABLE_KEY, billingStatus.publishableKey(),
        BillingFields.ACCESS, plan.access().wire(),
        // Nothing to choose: whoever has no plan is on the free one.
        BillingFields.MUST_CHOOSE, false,
        Fields.TIER, plan.access().tier().wire(),
        Fields.NAME, planNames(plan.access().tier()),
        BillingFields.ALLOWANCE, limitsOf(parentId),
        Fields.PLAN, !plan.held() ? null : Json.map(
            BillingFields.PLAN_ID, plan.planId(),
            Fields.PERIOD, plan.period(),
            BillingFields.REGION, plan.region(),
            Fields.CHILDREN, plan.access() == Access.MAX ? null : plan.children(),
            Fields.STATUS, plan.status(),
            BillingFields.TRIAL_END, Json.iso(plan.trialEnd()),
            BillingFields.PERIOD_END, Json.iso(plan.periodEnd()),
            BillingFields.CANCEL_AT_PERIOD_END, plan.cancelAtPeriodEnd(),
            // Set to end: what comes after (`free` / `none`; null — set to end before 2026-11-26) and who is deleted then.
            BillingFields.AFTER_CANCEL, plan.afterCancel() == null ? null : plan.afterCancel().wire(),
            BillingFields.CHILDREN_TO_REMOVE, plan.childrenToRemove(),
            // The lower plan that begins when this period ends, and who is deleted then; null — it renews as it is.
            BillingFields.CHANGE, plan.next() == null ? null : Json.map(
                Fields.TIER, plan.next().tier().wire(),
                Fields.PERIOD, plan.next().period(),
                Fields.AT, Json.iso(plan.next().at()),
                BillingFields.CHILDREN_TO_REMOVE, plan.next().childrenToRemove()),
            Fields.STARTED_AT, Json.iso(plan.startedAt()),
            // The owner's free months: until when nothing is charged; null — none.
            BillingFields.GIFT_UNTIL, Json.iso(plan.giftUntil()),
            // The last moment of the right of withdrawal (14 days from the start), while it lasts; null — none (gift, over).
            BillingFields.WITHDRAW_UNTIL, Json.iso(CancellationService.withdrawUntil(plan)),
            BillingFields.RETENTION_TAKEN, plan.retentionTaken(),
            // A discount now and the day the full price comes back.
            BillingFields.DISCOUNT, plan.discount() == null ? null : Json.map(
                BillingFields.PERCENT_OFF, plan.discount().percentOff(),
                BillingFields.AMOUNT_OFF, plan.discount().amountOff(),
                Fields.CURRENCY, plan.discount().currency(),
                BillingFields.FULL_FROM, Json.iso(plan.discount().fullFrom())),
            // The next payment as Stripe will charge it, and the one after.
            BillingFields.PAYMENTS, next == null ? null : Json.map(
                Fields.CURRENCY, next.currency(),
                BillingFields.FULL, next.full(),
                Fields.NEXT, Json.map(Fields.AT, Json.iso(next.next()), Fields.AMOUNT, next.nextAmount()),
                BillingFields.THEN, Json.map(Fields.AT, Json.iso(next.then()), Fields.AMOUNT, next.thenAmount()),
                BillingFields.DISCOUNT_UNTIL, Json.iso(next.discountUntil()),
                BillingFields.DISCOUNT_FOREVER, next.discountForever())),
        BillingFields.GIFT, null);
  }

  private Map<String, String> planNames(PlanTier tier) {
    try {
      return CatalogProducts.namesOf(catalogs.catalog(), tier);
    } catch (StripeException err) {
      return null;
    }
  }
}
