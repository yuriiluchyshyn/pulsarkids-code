package com.pulsarkids.api.service.billing.subscription.allowance;
import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.model.Defaults;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.stripe.exception.StripeException;
import java.time.Duration;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
/**
 * The terms of a demo (`docs/architecture/demo-access.md`), as the owner writes them in Stripe on the free plan's
 * product: `demo_days` — how many days from its start a demo not yet confirmed plays by another plan's rights, and
 * `demo_plan` — whose (`basic`). After those days the demo has the free plan's rights. Stripe silent or out of reach:
 * `Defaults.DEMO_FULL_GAMES_DAYS` days of Basic. The catalogue is the one `CatalogService` keeps (five minutes old at most).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DemoTerms {
  private final CatalogService catalogs;
  private final BillingService billing;

  /** The days of a demo's week. */
  public int days() {
    if (!billing.configured()) return Defaults.DEMO_FULL_GAMES_DAYS;
    try {
      return CatalogProducts.demoDays(catalogs.catalog(), Defaults.DEMO_FULL_GAMES_DAYS);
    } catch (StripeException err) {
      log.warn("[billing] the demo's days not read, {} assumed: {}", Defaults.DEMO_FULL_GAMES_DAYS, err.getMessage());
      return Defaults.DEMO_FULL_GAMES_DAYS;
    }
  }

  /** Whose rights a demo has in its week. */
  public PlanTier tier() {
    if (!billing.configured()) return PlanTier.BASIC;
    try {
      return CatalogProducts.demoTier(catalogs.catalog(), PlanTier.BASIC);
    } catch (StripeException err) {
      log.warn("[billing] the demo's plan not read, Basic assumed: {}", err.getMessage());
      return PlanTier.BASIC;
    }
  }

  /** When a demo not yet confirmed has (or had) its week end, past or not; null — confirmed, unknown, or no week. */
  public Instant weekEnd(Parent parent) {
    if (parent == null || parent.isConfirmed() || parent.getCreatedAt() == null) return null;
    int days = days();
    return days <= 0 ? null : parent.getCreatedAt().plus(Duration.ofDays(days));
  }

  /** The same, only while it lasts at `now`. */
  public Instant until(Parent parent, Instant now) {
    Instant end = weekEnd(parent);
    return end != null && now.isBefore(end) ? end : null;
  }
}
