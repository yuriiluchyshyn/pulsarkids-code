package com.pulsarkids.api.promo.data;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** That an account took a promo code, and when (`wk_promo_redemptions`; `context` — `PromoContext`). */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "wk_promo_redemptions")
public class PromoRedemption {
  @Embeddable
  public record Key(Integer promoId, Integer parentId) {}

  @EmbeddedId
  private Key id;

  private String context;
  private Instant redeemedAt;

  public PromoRedemption(Integer promoId, Integer parentId, String context, Instant redeemedAt) {
    this.id = new Key(promoId, parentId);
    this.context = context;
    this.redeemedAt = redeemedAt;
  }
}
