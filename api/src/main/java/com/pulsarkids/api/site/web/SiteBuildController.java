package com.pulsarkids.api.site.web;

import com.pulsarkids.api.site.SiteRoutes;
import com.pulsarkids.api.site.service.SiteBuildService;
import com.pulsarkids.api.http.ApiController;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * What the static site is built from (`website/build/visibility.ts`, `.github/workflows/site-availability.yml`):
 *
 *   GET /api/site/build  → { games: { hidden, soon, opens }, galaxies: { hidden, soon, opens } }
 *
 * The games and galaxies put away everywhere, or not open yet (`Availability.forSite`).
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(SiteRoutes.BUILD)
public class SiteBuildController extends ApiController {
  private final SiteBuildService build;

  @GetMapping
  public ResponseEntity<Object> build() {
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(build.visibility());
  }
}
