package com.pulsarkids.api.mail.data;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** An address that asked never to get our letters again (`wk_mail_suppressed`) — an invited family that is no client. */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "wk_mail_suppressed")
public class MailSuppressed {
  @Id
  private String address;

  @Column(insertable = false, updatable = false)
  private Instant createdAt;

  public MailSuppressed(String address) {
    this.address = address;
  }
}
