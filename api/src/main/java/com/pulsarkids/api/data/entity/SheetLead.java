package com.pulsarkids.api.data.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.Setter;

/** A parent's address left on the site to print the worksheets (`site/web/SiteLeadsController`). One per mailbox. */
@Getter
@Setter
@Entity
@Table(name = "wk_sheet_leads")
public class SheetLead {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private String email;
  private String emailKey;
  private String lang;
  private String country;
  /** The site page it was left on: `/worksheets/`, `/uk/worksheets/add-10/`. */
  private String page;
  /** `utm_source` of the visit, or the site that sent the visitor. */
  private String source;
  /** The owner's link (`?l=…`) the visitor came by. */
  private String linkCode;

  @Column(updatable = false)
  private Instant createdAt = Instant.now();
}
