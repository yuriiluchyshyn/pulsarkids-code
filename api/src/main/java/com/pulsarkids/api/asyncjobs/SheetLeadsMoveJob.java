package com.pulsarkids.api.asyncjobs;

import com.pulsarkids.api.site.service.SheetLeadService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Lazy;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Every hour until it is done: the worksheets' addresses our database kept before Brevo go to Brevo's «Аркуші». */
@Slf4j
@Lazy(false)
@Component
@RequiredArgsConstructor
public class SheetLeadsMoveJob {
  private final SheetLeadService leads;

  @Scheduled(initialDelay = 150_000, fixedDelay = 3_600_000)
  public void move() {
    try {
      leads.moveOld();
    } catch (RuntimeException err) {
      log.error("[sheets] old addresses not moved to Brevo: {}", err.getMessage());
    }
  }
}
