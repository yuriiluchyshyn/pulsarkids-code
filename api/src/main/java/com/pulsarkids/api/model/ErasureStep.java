package com.pulsarkids.api.model;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.experimental.Accessors;

/** The steps of deleting an account whole (`AccountErasureService`), in the order they are taken; the account is last. */
@Getter
@Accessors(fluent = true)
@RequiredArgsConstructor
public enum ErasureStep implements Wire {
  /** Stripe's subscriptions of the account, on both sides of Stripe: cancelled at once. */
  STRIPE_SUBSCRIPTIONS("stripe_subscriptions"),
  /** Stripe's customers of the account (card, address, name): deleted; Stripe keeps the invoices. */
  STRIPE_CUSTOMERS("stripe_customers"),
  /** Every Auth0 user of the address. */
  AUTH0("auth0"),
  /** The journal of letters («📬 Пошта») to and from the address. */
  LETTERS("letters"),
  /** The worksheets' mailing list («📩 Аркуші: пошта»). */
  SHEET_LEADS("sheet_leads"),
  /** The address and name in other families' invitations. */
  INVITATIONS("invitations"),
  /** The account itself, with its children, their data, the outbox and the digests (cascade). */
  ACCOUNT("account");

  private final String wire;
}
