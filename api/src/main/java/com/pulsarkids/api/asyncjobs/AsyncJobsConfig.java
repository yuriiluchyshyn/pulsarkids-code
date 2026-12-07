package com.pulsarkids.api.asyncjobs;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

/** Turns Spring's scheduler on for the jobs of this package. */
@Configuration
@EnableScheduling
public class AsyncJobsConfig {}
