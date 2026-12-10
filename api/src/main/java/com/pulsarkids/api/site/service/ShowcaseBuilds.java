package com.pulsarkids.api.site.service;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.marketing.Showcase;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.marketing.ShowcaseAudience;
import com.pulsarkids.api.site.model.SiteBuildState;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.marketing.showcase.ShowcaseService;
import com.pulsarkids.api.site.core.SiteBuild;
import com.stripe.exception.StripeException;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
/**
 * The page of prices is drawn into the static site when it is built (for crawlers; a visitor's browser asks the API
 * anew). So when what it shows changes — the owner saved the showcase or the plans, a campaign began or ended, a plan or a
 * price changed in Stripe — the site is ordered built anew (`SiteBuild`). Looked at once a minute; the first look only notes what holds.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ShowcaseBuilds {
  private final ShowcaseService showcase;
  private final BillingService billing;
  private final CatalogService catalogs;
  private final SettingsService siteSettings;
  private volatile Map<String, Object> seen;
  /** One look (once a minute: `asyncjobs/ShowcaseBuildsJob`). */
  public void look() {
    Showcase.Active active = showcase.active();
    Object plans = null;
    try {
      if (siteSettings.paidModeOn() && billing.configured()) plans = catalogs.plansFor(null, ShowcaseAudience.SITE).get(Fields.PLANS);
    } catch (StripeException err) {
      // Not known this time: what was seen stays, the next look compares with it.
      log.error("[showcase] the plans not read: {}", err.getMessage());
      return;
    }
    Map<String, Object> now = Json.map(Fields.PLANS, plans, Fields.STOREFRONT, active.of(ShowcaseAudience.SITE).view(), Fields.CAMPAIGN, active.campaign() == null ? null : active.campaign().id());
    Map<String, Object> before = seen;
    seen = now;
    if (before == null) return;
    SiteBuildState state = SiteBuild.orderIfChanged(before, now);
    if (state != SiteBuildState.UNCHANGED) log.info("[showcase] what holds changed; the site: {}", state.wire());
  }
}
