package com.pulsarkids.api.data.speech;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** How a child's tasks of one game went in one ISO week. */
@Getter
@NoArgsConstructor
@Entity
@Table(name = "wk_task_quality")
public class TaskQuality {
  @Embeddable
  public record Key(String childId, String gameId, String weekKey) {}

  @EmbeddedId
  private Key id;

  private int atOnce;
  private int firstMistakes;
  private int repeatMistakes;
}
