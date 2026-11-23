package com.pulsarkids.api.data.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import java.io.Serializable;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * The plan of an account (`SubscriptionService`): what the parent chose
 * (`plan` — `PlanChoice`, null — nothing yet), the Stripe subscription it is
 * paid by, as Stripe last told it, and a gift of Family that needs no payment.
 * One row per side of Stripe (`mode` — `BillingMode`): the sandbox and real
 * money share no customers, subscriptions or codes.
 */
@Getter
@Setter
@Entity
@Table(name = "wk_billing_accounts")
@IdClass(BillingAccount.Key.class)
public class BillingAccount {
  /** An account's row on one side of Stripe. */
  @Getter
  @NoArgsConstructor
  @AllArgsConstructor
  @EqualsAndHashCode
  public static class Key implements Serializable {
    private Integer parentId;
    private String mode;
  }

  @Id
  private Integer parentId;

  @Id
  private String mode;

  private String plan;
  private String stripeCustomerId;
  private String stripeSubscriptionId;
  /** Stripe's subscription status: trialing, active, past_due, canceled… */
  private String status;
  private String planId;
  private String period;
  private String region;
  private Integer children;
  private Instant trialEnd;
  private Instant periodEnd;
  private boolean cancelAtPeriodEnd;
  /** Why Family is a gift (`GiftSource`, with a promotion code's id after a colon); null — no gift. */
  private String gift;
  /** The code the gift came with, as the parent typed it. */
  private String giftCode;
  /** How many children a gift of an offer gives; null — any number. */
  private Integer giftChildren;
  /** When a gift of an offer of some months ends; null — while its code is valid. */
  private Instant giftUntil;
  private Instant chosenAt;
  private Instant updatedAt = Instant.now();
}
