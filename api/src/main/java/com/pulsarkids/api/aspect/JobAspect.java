package com.pulsarkids.api.aspect;

import com.pulsarkids.api.common.aop.Job;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;

/** One pass of a {@link Job} that fails is logged and forgotten: the next pass runs on time. */
@Slf4j
@Aspect
@Component
public class JobAspect {

  @Around("@annotation(job)")
  public Object run(ProceedingJoinPoint pass, Job job) throws Throwable {
    try {
      return pass.proceed();
    } catch (RuntimeException err) {
      log.error("{} failed: {}", job.value(), err.getMessage());
      return null;
    }
  }
}
