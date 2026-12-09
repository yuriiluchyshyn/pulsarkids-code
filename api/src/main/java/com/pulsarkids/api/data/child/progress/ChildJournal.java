package com.pulsarkids.api.data.child.progress;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** What a child noted in the journal games, by game and day — already cleaned by `core/account/Journal`. */
@Getter
@Setter
@Entity
@Table(name = "wk_child_journal")
public class ChildJournal {
  @Id
  private String childId;

  @JdbcTypeCode(SqlTypes.JSON)
  private JsonNode journals;

  private Instant updatedAt;
}
