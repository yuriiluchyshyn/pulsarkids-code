package com.pulsarkids.api.mail.data.inbox;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.io.Serializable;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** A family's answer to a letter's question (`wk_mail_answers`): the last one given. */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "wk_mail_answers")
public class MailAnswerEntry {
  @Embeddable
  public record Key(Integer parentId, String letter) implements Serializable {}

  @EmbeddedId
  private Key id;

  private String answer;
  private String comment;
  private Instant answeredAt;

  public MailAnswerEntry(Key id) {
    this.id = id;
  }
}
