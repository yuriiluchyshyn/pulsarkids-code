package com.pulsarkids.api.mail.data;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.Setter;

/** A letter in the outbox (`wk_mail_outbox`): written whole when it is queued, handed to Resend by `MailOutbox.dispatch`. */
@Getter
@Setter
@Entity
@Table(name = "wk_mail_outbox")
public class MailLetter {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  /** `MailKind`. */
  private String kind;
  /** The account it is about (its switches are checked again before sending); NULL — the owner's. */
  private Integer parentId;
  private String toEmail;
  private String lang;
  private String subject;
  private String bodyText;
  private String bodyHtml;
  /** The one-click unsubscribe address of its `List-Unsubscribe` header; NULL — none. */
  private String unsubscribeUrl;
  /** `MailStatus`. */
  private String status;
  private int attempts;
  private String lastError;
  private Instant dueAt;

  @Column(insertable = false, updatable = false)
  private Instant createdAt;

  private Instant sentAt;
}
