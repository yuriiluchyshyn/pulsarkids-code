package com.pulsarkids.api.mail.service;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

/** Turns Spring's scheduler on for `MailScheduler`. */
@Configuration
@EnableScheduling
public class MailConfig {}
