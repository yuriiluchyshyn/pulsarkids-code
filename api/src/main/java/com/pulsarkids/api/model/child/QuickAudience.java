package com.pulsarkids.api.model.child;

import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.experimental.Accessors;

/** Whose quick access (an icon on a device's home screen) a record is about: a child's game, or the parents' cabinet. */
@Getter
@Accessors(fluent = true)
@RequiredArgsConstructor
public enum QuickAudience implements Wire {
  KID("kid"),
  PARENT("parent");

  private final String wire;
}
