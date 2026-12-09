package com.pulsarkids.api.asyncjobs;

import com.pulsarkids.api.site.service.ShowcaseBuilds;
import com.pulsarkids.api.common.aop.Job;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Lazy;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Once a minute: when what the page of prices shows changed, the static site is ordered built anew (`ShowcaseBuilds`). */
@Lazy(false)
@Component
@RequiredArgsConstructor
public class ShowcaseBuildsJob {
  private final ShowcaseBuilds builds;

  @Job("[showcase] look")
  @Scheduled(initialDelay = 60_000, fixedDelay = 60_000)
  public void look() {
    builds.look();
  }
}
