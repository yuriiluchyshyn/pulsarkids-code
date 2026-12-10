package com.pulsarkids.api.site.web;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.service.marketing.settings.AvailabilityService;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.pulsarkids.api.model.marketing.ShowcaseAudience;

import com.pulsarkids.api.core.marketing.Availability;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.site.SiteRoutes;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Who is reading the site — asked once per page (`website/src/scripts/visitor.ts`):
 *
 *   GET /api/site/visitor  → { country, langs, paid, showcase: { siteTheme, ticker } }
 *
 * `country` — ISO alpha-2 of the request's address (`GeoIp`), null when unknown;
 * `langs` — the site's languages the owner offers there (`/admin/settings/availability`),
 * null — all of them; `paid` — the paid mode is on (the page of prices is shown); `showcase` — the theme the pages
 * wear and the ticker over their header (`CatalogService.showcase`).
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(SiteRoutes.VISITOR)
public class SiteVisitorController extends ApiController {
  private final AvailabilityService availability;
  private final SettingsService siteSettings;
  private final CatalogService catalogs;

  @GetMapping
  @SuppressWarnings("unchecked")
  public ResponseEntity<Object> visitor(HttpServletRequest request) {
    String country = Requests.country(request);
    Map<String, Object> langs = (Map<String, Object>) availability.availabilityOf(country).get(Fields.LANGS);
    Object site = langs == null ? null : langs.get(Fields.SITE);
    Map<String, Object> out = Availability.visitor(country, site, siteSettings.paidModeOn());
    out.put(Fields.SHOWCASE, catalogs.showcase(ShowcaseAudience.SITE));
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(out);
  }
}
