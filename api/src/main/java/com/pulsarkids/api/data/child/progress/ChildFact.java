package com.pulsarkids.api.data.child.progress;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** A fact of a game told to a child since the last weekly letter (`mail/core/FactBook` has the texts). */
@Getter
@NoArgsConstructor
@Entity
@Table(name = "wk_child_facts")
public class ChildFact {
  @Embeddable
  public record Key(String childId, String factId) {}

  @EmbeddedId
  private Key id;

  private String gameId;
  private Instant toldAt;
}
