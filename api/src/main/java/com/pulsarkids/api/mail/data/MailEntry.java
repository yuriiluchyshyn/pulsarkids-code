package com.pulsarkids.api.mail.data;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** A letter of the journal (`wk_mail_log`): one we sent, or one we received — the admin's «Пошта». */
@Getter
@Setter
@Entity
@Table(name = "wk_mail_log")
public class MailEntry {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  /** `MailDirection`. */
  private String direction;
  /** `MailKind`. */
  private String kind;
  /** The other side of the conversation, lower case. */
  private String address;
  /** Our address in it. */
  private String ours;
  private Integer parentId;
  private String subject = "";
  private String bodyText;
  private String bodyHtml;

  /** `[{ filename, contentType, size }]` — names only: the files stay in the owner's Gmail. */
  @JdbcTypeCode(SqlTypes.JSON)
  private JsonNode attachments;

  /** The mail service's id of the letter (Brevo's `messageId`; the column keeps the name from Resend's time). */
  private String resendId;
  /** `MailStatus`: sent, failed, received. */
  private String status;
  private String error;
  private Instant readAt;

  @Column(insertable = false, updatable = false)
  private Instant createdAt;
}
