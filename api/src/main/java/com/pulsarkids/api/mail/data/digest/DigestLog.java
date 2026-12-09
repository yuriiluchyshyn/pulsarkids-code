package com.pulsarkids.api.mail.data.digest;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** That an account's digest of a week was made (`wk_digest_log`) — one a week, however often the scheduler passes. */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "wk_digest_log")
public class DigestLog {
  @Embeddable
  public record Key(Integer parentId, String weekKey) {}

  @EmbeddedId
  private Key id;

  private Instant sentAt;

  public DigestLog(Integer parentId, String weekKey, Instant sentAt) {
    this.id = new Key(parentId, weekKey);
    this.sentAt = sentAt;
  }
}
