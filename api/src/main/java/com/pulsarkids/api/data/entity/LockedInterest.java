package com.pulsarkids.api.data.entity;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** How often a child touched a game closed in the family's plan; counted anew after each letter. */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "wk_blurred_game_interest")
public class LockedInterest {
  @Embeddable
  public record Key(String childId, String gameId) {}

  @EmbeddedId
  private Key id;

  private int clickCount;
  private Instant firstClickedAt;
  private Instant lastClickedAt;
  private Instant notifiedAt;
}
