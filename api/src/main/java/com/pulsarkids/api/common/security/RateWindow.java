package com.pulsarkids.api.common.security;

import java.util.HashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;

/**
 * How often one caller may knock in a window of time. Kept in memory for that
 * window only and never written anywhere; one server, so nothing to share.
 * Past `MAX_KEYS` callers the window starts over: a flood of new addresses
 * must not grow the map on a small box.
 */
@RequiredArgsConstructor
public final class RateWindow {
  private static final int MAX_KEYS = 50_000;

  private final int limit;
  private final long windowMs;
  private final Map<String, Integer> counts = new HashMap<>();
  private long started;

  public synchronized boolean allow(String key, long now) {
    if (now - started >= windowMs || counts.size() >= MAX_KEYS) {
      counts.clear();
      started = now;
    }
    return counts.merge(key, 1, Integer::sum) <= limit;
  }
}
