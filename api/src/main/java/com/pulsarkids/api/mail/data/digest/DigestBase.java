package com.pulsarkids.api.mail.data.digest;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** What a child had when the last digest was made (`wk_digest_base`): `steps` is `{ "math:add": 4, … }`. */
@Getter
@Setter
@Entity
@Table(name = "wk_digest_base")
public class DigestBase {
  @Id
  private String childId;

  private Instant takenAt;
  private int tasksCompleted;
  private int artifacts;

  @JdbcTypeCode(SqlTypes.JSON)
  private JsonNode steps;
}
