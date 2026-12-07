package com.pulsarkids.api.asyncjobs;

import com.pulsarkids.api.site.service.ShowcaseBuilds;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Lazy;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Once a minute: when what the page of prices shows changed, the static site is ordered built anew (`ShowcaseBuilds`). */
@Slf4j
@Lazy(false)
@Component
@RequiredArgsConstructor
public class ShowcaseBuildsJob {
  private final ShowcaseBuilds builds;

  @Scheduled(initialDelay = 60_000, fixedDelay = 60_000)
  public void look() {
    try {
      builds.look();
    } catch (RuntimeException err) {
      log.error("[showcase] look failed: {}", err.getMessage());
    }
  }
}
