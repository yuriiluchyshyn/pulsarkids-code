package com.pulsarkids.api.mail.data.notices;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.io.Serializable;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** A family told of a change (`wk_notice_recipients`): its letter in the outbox, and when «Зрозуміло» was pressed. */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "wk_notice_recipients")
public class NoticeRecipient {
  @Embeddable
  public record Key(String noticeId, Integer parentId) implements Serializable {}

  @EmbeddedId
  private Key id;

  private Long letterId;
  private Instant readAt;

  public NoticeRecipient(String noticeId, int parentId, Long letterId) {
    this.id = new Key(noticeId, parentId);
    this.letterId = letterId;
  }
}
