package com.pulsarkids.api.model.account;

import com.pulsarkids.api.model.Wire;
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
  /**
   * Everything Brevo holds of the address: letters it was given and not sent yet are cancelled, then the contact (its
   * lists — the subscriptions — and its place in every automation) and the log of its letters are deleted.
   */
  BREVO("brevo"),
  /** The journal of letters («📬 Пошта») to and from the address. */
  LETTERS("letters"),
  /** The address and name in other families' invitations. */
  INVITATIONS("invitations"),
  /** The account itself, with its children, their data, the outbox and the digests (cascade). */
  ACCOUNT("account");

  private final String wire;
}
