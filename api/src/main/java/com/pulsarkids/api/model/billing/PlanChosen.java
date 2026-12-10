package com.pulsarkids.api.model.billing;

import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.plans.PlanTier;
import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * A Spring event: a family has just begun a plan or moved to another one (Basic, Family, Max). Stripe's webhook tells it
 * (`web/billing/StripeWebhookController`, `StripeEventsService.chosen`); the mail side greets the family with what the plan
 * opens (`mail/service/letters/PlanWelcomeLetter`) — an event, so that `web` and `service` do not reach into `mail`.
 *
 * @param parentId the account
 * @param tier     the plan
 * @param names    the plan's name in each language, as the catalogue has it («Сімейний»)
 * @param features what it includes in each language — the lines of its card on the prices page (Stripe's catalogue)
 * @param trialEnd when its free days end; null — no trial
 */
public record PlanChosen(int parentId, PlanTier tier, Map<Lang, String> names, Map<Lang, List<String>> features, Instant trialEnd) {}
