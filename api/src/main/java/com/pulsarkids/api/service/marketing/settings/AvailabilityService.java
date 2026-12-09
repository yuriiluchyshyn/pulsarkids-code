package com.pulsarkids.api.service.marketing.settings;

import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.core.marketing.Availability;
import com.pulsarkids.api.data.marketing.SettingRepository;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * What is offered to a visitor: the owner's availability rules (`core/marketing/Availability`), read at most every
 * half a minute.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AvailabilityService {
  /** The owner's rules are read at most this often by one running instance; a change shows within it. */
  private static final long RULES_TTL_MS = 30_000;
  public static final String AVAILABILITY_KEY = "availability";

  private final SettingRepository settings;
  private final TransactionTemplate tx;

  private volatile ObjectNode rules;

  private volatile long rulesAt;

  /** The owner's rules, clean. Throws when the database cannot be read. */
  public ObjectNode availabilityRules() {
    ObjectNode kept = rules;
    if (kept != null && System.currentTimeMillis() - rulesAt < RULES_TTL_MS) return kept;
    ObjectNode config = Availability.clean(tx.execute((status) -> settings.findById(AVAILABILITY_KEY).map((row) -> row.getValue()).orElse(null)));
    rules = config;
    rulesAt = System.currentTimeMillis();
    return config;
  }

  /** The rules were just changed: this instance reads them anew at once. */
  public void forgetAvailabilityRules() {
    rules = null;
  }

  /**
   * What the site and the game offer a visitor from `country`. Never throws:
   * with the database out of reach nothing is restricted — the game must open.
   */
  public Map<String, Object> availabilityOf(String country) {
    try {
      return Availability.forCountry(availabilityRules(), country);
    } catch (Exception err) {
      log.error("[availability] rules not read: {}", err.getMessage());
      return Availability.forCountry(Availability.empty(), country);
    }
  }
}
