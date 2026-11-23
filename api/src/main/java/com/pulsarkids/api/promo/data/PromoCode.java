package com.pulsarkids.api.promo.data;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.Setter;

/** One of the owner's promo codes (`wk_promo_codes`); `audience` and `reward` hold `PromoAudience` / `PromoReward`. */
@Getter
@Setter
@Entity
@Table(name = "wk_promo_codes")
public class PromoCode {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Integer id;

  private String code;
  private String audience;
  private String reward;
  private Integer discountPercent;
  private Integer trialDays;
  /** The Stripe promotion code a link of this code hands on to the paywall (`?offer=`); NULL — none. */
  private String offerCode;
  /** How many accounts may take it; NULL — any. */
  private Integer maxUses;
  private int usedCount;
  private String note = "";
  private boolean active = true;
  /** Until when it can be taken; NULL — for ever. What it gave stays after this (a lifetime VIP is for ever). */
  private Instant expiresAt;

  @Column(insertable = false, updatable = false)
  private Instant createdAt;
}
