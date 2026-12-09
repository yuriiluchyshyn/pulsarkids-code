package com.pulsarkids.api.mail.service.brevo;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Stripe's words several parts of billing share: the metadata of our customers and subscriptions, statuses,
 * expansions.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class BrevoSyncWords {
  static final String LANG = "lang";
  static final String NONE = "";
}
