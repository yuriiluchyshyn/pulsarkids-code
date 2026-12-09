package com.pulsarkids.api.mail.timeline.brevo;

import java.time.Instant;

/** One thing that happened to a letter Brevo sent (`/smtp/statistics/events`): `event` — requests, delivered, opened, hardBounces… */
public record BrevoEvent(String event, Instant at, String subject, Long templateId, String messageId, String reason) {}
