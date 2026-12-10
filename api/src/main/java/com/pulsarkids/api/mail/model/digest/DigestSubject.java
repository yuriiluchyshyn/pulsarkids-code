package com.pulsarkids.api.mail.model.digest;

import com.pulsarkids.api.model.Wire;

/**
 * The galaxies a digest tells the week by — the game's subjects (`game/src/games/<id>`), by the module id of
 * `wk_child_progress`. A new galaxy is a constant here and its name under `mail.digest.subject.<id>`; a module
 * not listed counts only in the totals.
 */
public enum DigestSubject implements Wire {
  MATH,
  LANGUAGE,
  LOGIC,
  GEOGRAPHY,
  HISTORY,
  NATURE,
  ECOLOGY,
  ASTRONOMY,
  ART,
  OBSERVATION;

  @Override
  public String wire() {
    return name().toLowerCase();
  }

  /** The key of its name in the message files. */
  public String textKey() {
    return "mail.digest.subject." + wire();
  }
}
