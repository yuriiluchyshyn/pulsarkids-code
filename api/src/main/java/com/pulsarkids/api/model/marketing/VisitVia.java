package com.pulsarkids.api.model.marketing;

import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.experimental.Accessors;

/** How a visitor got into the trial game: by a link, by the button on our own site, by the button on a game's own page there, or by the QR code of a printed sheet. */
@Getter
@Accessors(fluent = true)
@RequiredArgsConstructor
public enum VisitVia implements Wire {
  LINK("link"),
  SITE("site"),
  PAGE("page"),
  SHEET("sheet");

  private final String wire;
}
