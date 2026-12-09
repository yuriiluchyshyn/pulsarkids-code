package com.pulsarkids.api.model.child;

import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.experimental.Accessors;

/** What was answered on one device to the offer of quick access — after either, it is not offered there by itself again. */
@Getter
@Accessors(fluent = true)
@RequiredArgsConstructor
public enum QuickChoice implements Wire {
  /** Put on the home screen (or the steps to do it followed to the end). */
  ADDED("added"),
  /** «Не показувати більше»: the family does not want it on this device. */
  DECLINED("declined");

  private final String wire;
}
