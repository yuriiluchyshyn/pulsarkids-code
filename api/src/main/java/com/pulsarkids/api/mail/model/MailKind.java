package com.pulsarkids.api.mail.model;

import com.pulsarkids.api.model.Wire;

/**
 * What a letter is. In the outbox it says which of the parent's switches may stop it: the weekly digest
 * (`MailSwitch.DIGEST`), news (`NEWS`), tips and offers (`OFFERS`); a preview the owner asked for answers to no switch. In the
 * journal (`wk_mail_log`) it also names the letters sent past the outbox — a letter of the site's form forwarded to
 * the owner, the owner's answer to it, an invoice, a change of plan — the owner's answer from «Пошта», and a letter
 * received.
 */
public enum MailKind implements Wire {
  DIGEST,
  MARKETING,
  /** Tips for parents and special offers (`MailSwitch.OFFERS`). */
  OFFERS,
  /** Closed games a child keeps touching (`MailSwitch.LOCKED_GAMES`). */
  LOCKED_GAMES,
  /** The one letter of a demo begun on the site (`DemoLetter`): a letter of the service, no switch stops it. */
  DEMO,
  /** The engagement programme's five letters (`EngagementStep`); they answer to `MailSwitch.OFFERS`. */
  ENGAGEMENT_0,
  ENGAGEMENT_1,
  ENGAGEMENT_3,
  ENGAGEMENT_7,
  ENGAGEMENT_14,
  PREVIEW,
  FEEDBACK,
  REPLY,
  /** Letters about paying, sent until 2026-11-25 — now Stripe's own; kept so the journal still reads old rows. */
  INVOICE,
  BILLING,
  ANSWER,
  INBOUND,
  /** An invitation a family sent a friend by our letter; none is sent since 2026-12-02 — kept so the journal still reads old rows. */
  REFERRAL,
  /**
   * The receipt of a withdrawal from the contract (EU 2011/83, art. 11a): what was declared, when, of which contract.
   * Ours, not Stripe's — Stripe knows no withdrawal, only a cancelled subscription and a refund.
   */
  WITHDRAWAL,
  /** An account nobody opens is to be deleted (`Inactive`): a letter of the service, no switch stops it. */
  INACTIVE,
  /** A change of the terms, a price or the privacy policy (`NoticeKind`): a letter of the service, no switch stops it. */
  NOTICE,
  /** A plan bought or changed: what it opens (`PlanWelcomeLetter`); a letter of the service, no switch stops it. */
  PLAN_WELCOME,
  /** A letter of the information programmes (`InfoProgramme`); they answer to `MailSwitch.OFFERS`. */
  START_PROGRAM,
  RETURN_PROGRAM,
  /** A letter of the programme DISCOVER (`mail/core/Discover`): what the playing family has not tried; answers to `MailSwitch.OFFERS`. */
  DISCOVER,
  /** A letter of PLAN_RHYTHM (`mail/core/Rhythm`): a game for a family on a paid plan, by how its children play; answers to `MailSwitch.OFFERS`. */
  PLAN_RHYTHM,
  /** An account 15 minutes old with no child (`mail/core/Activation`); answers to `MailSwitch.OFFERS`. */
  NO_CHILD_REMINDER,
  /** A first child 15 minutes old who has not played (`mail/core/Activation`); answers to `MailSwitch.OFFERS`. */
  CHILD_NO_FIRST_GAME;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
