package com.pulsarkids.api.site.model;

import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.experimental.Accessors;

/** What became of the public site after the owner saved what is offered (`SiteBuild`). */
@Getter
@Accessors(fluent = true)
@RequiredArgsConstructor
public enum SiteBuildState implements Wire {
  /** GitHub took the order: the site is built anew and deployed in a few minutes. */
  STARTED("started"),
  /** What the site shows did not change: nothing to build. */
  UNCHANGED("unchanged"),
  /** This server is not set up to order builds (no `SITE_BUILD_TOKEN`). */
  OFF("off"),
  /** GitHub refused or did not answer. */
  FAILED("failed");

  private final String wire;
}
