package com.pulsarkids.api.service.billing.stripe;

import com.pulsarkids.api.core.billing.subscription.Plan;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.SCHEDULE_ACTIVE;

import com.pulsarkids.api.model.billing.BillingMode;
import com.stripe.exception.StripeException;
import com.stripe.model.Discount;
import com.stripe.model.SubscriptionSchedule;
import com.stripe.param.SubscriptionScheduleUpdateParams;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/** Stripe's subscription schedules — how a move to a lower plan waits for the end of the period paid for. */
@Component
@RequiredArgsConstructor
public class Schedules {
  private static final String SCHEDULE_NOT_STARTED = "not_started";

  private final BillingService billing;

  /** The phase of a schedule that is on now, unchanged. */
  public static SubscriptionScheduleUpdateParams.Phase same(SubscriptionSchedule.Phase now) {
    SubscriptionScheduleUpdateParams.Phase.Builder phase = SubscriptionScheduleUpdateParams.Phase.builder()
        .setStartDate(now.getStartDate())
        .setEndDate(now.getEndDate());
    if (now.getTrialEnd() != null) phase.setTrialEnd(now.getTrialEnd());
    for (SubscriptionSchedule.Phase.Item item : now.getItems()) {
      phase.addItem(SubscriptionScheduleUpdateParams.Phase.Item.builder().setPrice(item.getPrice()).setQuantity(item.getQuantity()).build());
    }
    for (SubscriptionSchedule.Phase.Discount had : now.getDiscounts() == null ? List.<SubscriptionSchedule.Phase.Discount>of() : now.getDiscounts()) {
      SubscriptionScheduleUpdateParams.Phase.Discount.Builder discount = SubscriptionScheduleUpdateParams.Phase.Discount.builder();
      if (had.getDiscount() != null) discount.setDiscount(had.getDiscount());
      else if (had.getPromotionCode() != null) discount.setPromotionCode(had.getPromotionCode());
      else discount.setCoupon(had.getCoupon());
      phase.addDiscount(discount.build());
    }
    return phase.build();
  }

  /** The subscription goes on as it is: whatever its schedule was to change is forgotten. */
  public void unschedule(Plan plan) throws StripeException {
    release(billing.mode(), billing.client().v1().subscriptions().retrieve(plan.subscriptionId()).getSchedule());
  }

  public void release(BillingMode mode, String scheduleId) throws StripeException {
    if (scheduleId == null) return;
    var schedules = billing.client(mode).v1().subscriptionSchedules();
    String status = schedules.retrieve(scheduleId).getStatus();
    if (SCHEDULE_ACTIVE.equals(status) || SCHEDULE_NOT_STARTED.equals(status)) schedules.release(scheduleId);
  }
}
