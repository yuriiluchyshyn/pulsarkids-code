package com.pulsarkids.api.common.aop;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * A job on the service's clock (`asyncjobs/`): a failure of one pass is logged as `<name> failed: <why>` and never
 * stops the schedule (`aspect/JobAspect`). The job's own switch (`MAIL_SENDING`, `BREVO_SYNC`, …) stays in its body.
 */
@Documented
@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
public @interface Job {
  /** How the log names the job, e.g. `[mail] digests`. */
  String value();
}
