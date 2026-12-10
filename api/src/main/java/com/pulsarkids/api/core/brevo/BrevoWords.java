package com.pulsarkids.api.core.brevo;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** The words of Brevo's API (JSON fields, the page size) more than one part of it uses. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class BrevoWords {
  static final int PAGE = 500;
  static final String EMAIL = "email";
  static final String NAME = "name";
  static final String ID = "id";
  static final String BLOCKED = "emailBlacklisted";
}
