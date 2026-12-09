package com.pulsarkids.api.site.service;

import com.pulsarkids.api.service.marketing.settings.AvailabilityService;
import com.pulsarkids.api.core.marketing.Availability;
import com.pulsarkids.api.site.model.SiteBuildState;
import com.pulsarkids.api.site.core.SiteBuild;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * What the static site is built from, and ordering it built anew. The rules
 * are the owner's (`/admin/settings/availability`, `AvailabilityService`); the
 * site sees them through `Availability.forSite` — the same lists with no
 * country.
 */
@Service
@RequiredArgsConstructor
public class SiteBuildService {
  private final AvailabilityService availability;

  /** What the site is built from now. With the rules out of reach it throws, so a build fails rather than shows what is put away. */
  public Map<String, Object> visibility() {
    return Availability.forSite(availability.availabilityRules());
  }

  /**
   * Saves what is offered through `save` and, when that changed what the site
   * shows, orders the site built anew (`SiteBuild`).
   */
  public SiteBuildState saveAndBuild(Runnable save) {
    availability.forgetAvailabilityRules();
    Map<String, Object> before = visibility();
    save.run();
    availability.forgetAvailabilityRules();
    return SiteBuild.orderIfChanged(before, visibility());
  }
}
