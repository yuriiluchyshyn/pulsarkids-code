package com.pulsarkids.api.model.account;

import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.experimental.Accessors;

/** The parts of the owner's side served at /api/admin/users?part=… */
@Getter
@Accessors(fluent = true)
@RequiredArgsConstructor
public enum AdminPart implements Wire {
  SETTINGS("settings"),
  LINKS("links"),
  AVAILABILITY("availability"),
  /** Where an account is in Auth0's and Stripe's dashboards: `?part=consoles&id=<parentId>`. */
  CONSOLES("consoles"),
  /** An account's letters on one line of time — sent, failed, planned — and its mailings: `?part=mail-timeline&id=<parentId>`. */
  MAIL_TIMELINE("mail-timeline");

  private final String wire;
}
