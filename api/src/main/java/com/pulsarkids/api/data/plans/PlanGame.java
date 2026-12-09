package com.pulsarkids.api.data.plans;

import com.pulsarkids.api.data.marketing.FreshRow;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** The owner's choice of one game in one plan; a game with no row stands as the catalogue says. */
@Getter
@NoArgsConstructor
@Entity
@Table(name = "wk_plan_games")
public class PlanGame extends FreshRow<PlanGame.Key> {
  @Embeddable
  public record Key(String planId, String gameId) {}

  @EmbeddedId
  private Key id;

  @Column(name = "is_open")
  private boolean open;

  public PlanGame(String planId, String gameId, boolean open) {
    this.id = new Key(planId, gameId);
    this.open = open;
  }
}
