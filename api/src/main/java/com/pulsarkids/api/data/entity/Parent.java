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

/** A parent account. The mailbox is its identity: `emailKey` is unique (see `Emails.key`). */
@Getter
@Setter
@Entity
@Table(name = "wk_parents")
public class Parent {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Integer id;

  private String email;
  /** NULL — an older row that shares its mailbox with another account. */
  private String emailKey;
  private String activeChildId;

  @Column(insertable = false, updatable = false)
  private Instant createdAt;

  /** The Google Speech key assigned to this account; NULL — the global one applies. */
  private Integer ttsKeyId;
  private boolean ttsOff;
  /** Switched off by the owner: no sign-in, no save — until switched on again. */
  private boolean disabled;
  /** The cabinet's language; NULL — not chosen. */
  private String lang;
  /** The country the account signed up from (`GeoIp`, ISO alpha-2, lower case); NULL — unknown. */
  private String country;

  /** Where the account came from (see `Source`); NULL — registered without a label. */
  private String signupSource;
  private String signupMedium;
  private String signupCampaign;
  private String signupLink;

  /** When the account's game or cabinet last loaded or saved its state (`AccountService.markSeen`). */
  private Instant lastSeenAt;

  /** How many times the parent signed in (`POST /api/auth/login`); the plan is asked for from the second on. */
  private int logins;

  /** The weekly digest of the children's progress (the cabinet's «Розсилка»); on by default. */
  private boolean digestEmails = true;
  /** News: new games, themed planets; on by default. */
  private boolean marketingEmails = true;

  /** Tips for parents and special offers — apart from the news since 2026-11-25; on by default. */
  private boolean offerEmails = true;

  /** When the parents said «yes» to tips and offers; NULL — never asked or not answered. Off again is `offerEmails`. */
  private Instant offerConsentAt;
  /** Why that «yes» counts (`ConsentBasis` wire); NULL with no consent. */
  private String offerConsentBasis;
  /** The engagement programme: begun anew by the owner (its earlier letters no longer count); NULL — by the rules. */
  private Instant funnelStartedAt;
  /** Stopped for this account by the owner; NULL — not stopped. */
  private Instant funnelStoppedAt;

  /** The evening letter about closed games a child keeps touching. */
  private boolean blurredGameEmails = true;
  /** The parent's IANA time zone as the browser tells it; NULL — not known yet. */
  private String timeZone;
  /** The parent ticked «never show again» in the first child's wizard (`first-child-wizard.feature`). */
  private boolean childWizardOff;

  /**
   * When the address was proved the parents' own — signing in through Auth0 (`email-demo-access.feature`); NULL — a
   * demo begun on the site with the address alone: it plays on the free plan, gets one letter of the service, pays
   * nothing and is deleted after 30 days unused.
   */
  private Instant confirmedAt;

  /** The address is proved: mailings, payment and a life beyond 30 unused days are for such accounts only. */
  public boolean isConfirmed() {
    return confirmedAt != null;
  }

  /** The parent ticked «never show these offers again» in the window of plans that opens by itself (`plan-offer.feature`). */
  private boolean planOfferOff;

  /**
   * The account's customer in Stripe on each side (the sandbox, real money) — the ONLY thing about paying kept here:
   * the plan, the gifts, the codes, the cards and the invoices are Stripe's (`SubscriptionService`). NULL — none yet.
   */
  private String stripeCustomerTest;
  private String stripeCustomerLive;
  /** The save's version (`AccountService.saveState`); moved only by `ParentRepository.bumpStateVersion`. */
  @Column(insertable = false, updatable = false)
  private long stateVersion;
  /** «Вийти на всіх пристроях»: tokens issued before this are not taken; moved only by `ParentRepository.endSessionsBefore`. */
  @Column(insertable = false, updatable = false)
  private Instant sessionsFrom;
}
