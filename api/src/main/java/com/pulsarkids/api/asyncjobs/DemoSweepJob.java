package com.pulsarkids.api.asyncjobs;

import com.pulsarkids.api.service.demo.DemoService;
import java.time.Instant;
import com.pulsarkids.api.common.aop.Job;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Lazy;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Every hour: the demos nobody used for `DemoService.UNUSED` go, with their children and play. */
@Lazy(false)
@Component
@RequiredArgsConstructor
public class DemoSweepJob {
  private final DemoService demos;

  @Job("[demo] deleting unused demos")
  @Scheduled(initialDelay = 330_000, fixedDelay = 3_600_000)
  public void sweep() {
    demos.sweep(Instant.now());
  }
}
