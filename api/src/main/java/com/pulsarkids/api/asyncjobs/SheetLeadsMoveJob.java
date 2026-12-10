package com.pulsarkids.api.asyncjobs;

import com.pulsarkids.api.site.service.SheetLeadService;
import com.pulsarkids.api.common.aop.Job;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Lazy;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Every hour until it is done: the worksheets' addresses our database kept before Brevo go to Brevo's «Аркуші». */
@Lazy(false)
@Component
@RequiredArgsConstructor
public class SheetLeadsMoveJob {
  private final SheetLeadService leads;

  @Job("[sheets] moving old addresses to Brevo")
  @Scheduled(initialDelay = 150_000, fixedDelay = 3_600_000)
  public void move() {
    leads.moveOld();
  }
}
