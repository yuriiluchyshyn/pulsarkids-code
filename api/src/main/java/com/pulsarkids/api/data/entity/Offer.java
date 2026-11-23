package com.pulsarkids.api.data.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.Setter;

/**
 * One of the owner's offers (`/admin/offers`): a Stripe promotion code and how
 * a link with it is taken. The discount itself is Stripe's; kept here is only
 * what Stripe cannot say — whether a code that takes 100 % off still asks for a
 * card, and how many children it gives.
 */
@Getter
@Setter
@Entity
@Table(name = "wk_offers")
public class Offer {
  @Id
  private String promotionCodeId;

  /** The side of Stripe the code is on (`BillingMode`): the sandbox's codes are not real money's. */
  private String mode;

  /** The code as Stripe has it — what goes into the link. */
  private String code;
  /** The coupon takes 100 % off (a coupon's discount never changes in Stripe, so it is noted once). */
  private boolean fullDiscount;
  /** A 100 % code still goes through the payment form, so a card is on file when the discount ends. */
  private boolean cardRequired;
  /** How many children the offer gives — fixed for a 100 % code, the link's suggestion otherwise; null — the plan's own. */
  private Integer children;
  /** The period the link opens the payment with (`BillingPeriod`); null — the yearly one. */
  private String period;
  private String note = "";

  @Column(updatable = false)
  private Instant createdAt = Instant.now();
}
