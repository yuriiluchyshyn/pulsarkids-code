package com.pulsarkids.api.service.marketing.showcase;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.marketing.Showcase;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
/**
 * The showcase the owner set (`/admin/showcase`): the base storefront and the campaigns that switch it by time, kept as
 * one row of `wk_settings` (`showcase`) — choices only; prices and coupons stay Stripe's (`core/marketing/Showcase`, `Catalog`).
 * What holds is worked out on every question from the clock, so a campaign begins and ends at its minute with nothing
 * to run; `site/service/ShowcaseBuilds` only orders the static site built anew when what holds changes.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ShowcaseService {
  public static final String KEY = "showcase";
  /** Read at most this often by one running instance; a save is known here at once. */
  private static final long TTL_MS = 10_000;
  private final SettingsService siteSettings;
  private volatile Showcase.Config kept;
  private volatile long keptAt;
  /** The clock campaigns are timed by — fixed only by the tests (`fixNow`). */
  private static volatile Clock clock = Clock.systemUTC();
  /** Tests only: the moment the showcase is asked at (null — the real clock again). */
  public static void fixNow(Instant now) {
    clock = now == null ? Clock.systemUTC() : Clock.fixed(now, ZoneOffset.UTC);
  }
  public Instant now() {
    return clock.instant();
  }
  /** The config as kept, at most `TTL_MS` old; everyday when nothing was set or the database is out of reach. */
  public Showcase.Config config() {
    Showcase.Config known = kept;
    if (known != null && System.currentTimeMillis() - keptAt < TTL_MS) return known;
    try {
      Showcase.Config read = stored();
      kept = read;
      keptAt = System.currentTimeMillis();
      return read;
    } catch (Exception err) {
      log.error("[showcase] not read: {}", err.getMessage());
      return known != null ? known : Showcase.EMPTY;
    }
  }
  /** The config as the database has it this moment — what the admin panel shows and edits. */
  public Showcase.Config stored() {
    JsonNode value = siteSettings.setting(KEY);
    return Showcase.stored(value);
  }
  /** What holds now. */
  public Showcase.Active active() {
    return Showcase.activeAt(config(), now());
  }
  /** Keeps the owner's config: this instance knows it at once. */
  public Showcase.Config save(Showcase.Config config) {
    siteSettings.setSetting(KEY, Json.MAPPER.valueToTree(config.view()));
    kept = config;
    keptAt = System.currentTimeMillis();
    return config;
  }
  /** Forgets what was read (tests that write the setting themselves). */
  public void forget() {
    keptAt = 0;
  }
}
