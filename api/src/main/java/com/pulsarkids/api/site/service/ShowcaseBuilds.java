package com.pulsarkids.api.site.service;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Showcase;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.SiteBuildState;
import com.pulsarkids.api.service.ShowcaseService;
import com.pulsarkids.api.site.core.SiteBuild;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
/**
 * The page of prices is drawn into the static site when it is built (for crawlers; a visitor's browser asks the API
 * anew). So when what the showcase offers changes — the owner saved it, or a campaign began or ended — the site is
 * ordered built anew (`SiteBuild`). Looked at once a minute; the first look only notes what holds.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ShowcaseBuilds {
  private final ShowcaseService showcase;
  private volatile Map<String, Object> seen;
  @Scheduled(initialDelay = 60_000, fixedDelay = 60_000)
  public void look() {
    Showcase.Active active = showcase.active();
    Map<String, Object> now = Json.map(Fields.STOREFRONT, active.of(com.pulsarkids.api.model.ShowcaseAudience.SITE).view(), Fields.CAMPAIGN, active.campaign() == null ? null : active.campaign().id());
    Map<String, Object> before = seen;
    seen = now;
    if (before == null) return;
    SiteBuildState state = SiteBuild.orderIfChanged(before, now);
    if (state != SiteBuildState.UNCHANGED) log.info("[showcase] what holds changed; the site: {}", state.wire());
  }
}
