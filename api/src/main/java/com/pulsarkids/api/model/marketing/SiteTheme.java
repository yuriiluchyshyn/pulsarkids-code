package com.pulsarkids.api.model.marketing;

import com.pulsarkids.api.model.Wire;
/**
 * How the site's pages and the paywall are dressed (`/admin/showcase`, `ShowcaseService`): the everyday look, or a
 * season's — Black Friday's dark cosmos with gold and violet. The clients set it as `data-theme` on their root.
 */
public enum SiteTheme implements Wire {
  CLASSIC,
  BLACK_FRIDAY;
  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
