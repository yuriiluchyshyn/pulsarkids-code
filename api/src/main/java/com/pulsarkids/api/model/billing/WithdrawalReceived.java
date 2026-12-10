package com.pulsarkids.api.model.billing;

import com.pulsarkids.api.model.Lang;
import java.time.Instant;

/**
 * A Spring event: a family has just withdrawn from its contract (EU 2011/83, art. 11a). The
 * billing side publishes it (`SubscriptionController`), the mail side answers it with the receipt the law asks for
 * (`mail/service/letters/WithdrawalLetter`) — an event, so that `web` does not reach into `mail` (no cycle between modules,
 * `ArchitectureTest`). Published and handled in the same request, before the account is erased.
 *
 * @param email     the parent's address — where the receipt goes
 * @param lang      the language the parent withdrew in
 * @param planName  the plan's name in that language («Сімейний»)
 * @param period    `month` / `year`
 * @param startedAt when the subscription began
 * @param at        when the withdrawal was received
 * @param refunded  what is given back, in minor units (0 — nothing was paid)
 * @param currency  its currency (null when nothing is refunded)
 */
public record WithdrawalReceived(String email, Lang lang, String planName, String period, Instant startedAt, Instant at, long refunded, String currency) {}
