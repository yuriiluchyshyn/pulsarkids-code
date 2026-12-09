package com.pulsarkids.api.asyncjobs;

import com.pulsarkids.api.service.demo.DemoService;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Lazy;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Every hour: the demos nobody used for `DemoService.UNUSED` go, with their children and play. */
@Slf4j
@Lazy(false)
@Component
@RequiredArgsConstructor
public class DemoSweepJob {
  private final DemoService demos;

  @Scheduled(initialDelay = 330_000, fixedDelay = 3_600_000)
  public void sweep() {
    try {
      demos.sweep(Instant.now());
    } catch (RuntimeException err) {
      log.error("[demo] unused demos not deleted: {}", err.getMessage());
    }
  }
}
