package com.pulsarkids.api.core.brevo;

import lombok.AllArgsConstructor;
import lombok.Getter;

/** The addresses of Brevo's API we call, under its base address (`Brevo.endpoint`). */
@Getter
@AllArgsConstructor
public enum BrevoPath {
  CONTACTS("/contacts"),
  ATTRIBUTES("/contacts/attributes"),
  NORMAL("/contacts/attributes/normal/"),
  FOLDERS("/contacts/folders"),
  LISTS("/contacts/lists"),
  EVENTS("/events"),
  TEMPLATES("/smtp/templates"),
  SEND("/smtp/email"),
  /** What became of each letter: requests, delivered, opened, bounces… (at most 90 days back). */
  HISTORY("/smtp/statistics/events"),
  WORKFLOWS("/automation/workflows"),
  /** The log of the transactional letters, by message id or address (`DELETE` forgets it). */
  LOG("/smtp/log");

  private final String path;
}
