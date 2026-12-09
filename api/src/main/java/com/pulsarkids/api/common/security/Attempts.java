package com.pulsarkids.api.common.security;

import java.util.HashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;

/**
 * Wrong tries of one key (a nickname, an address) in a window of time: past the limit the key waits the window out.
 * Kept in memory only, like `RateWindow`; a full map forgets what has run out, then everything.
 */
@RequiredArgsConstructor
public final class Attempts {
  private static final int MAX_KEYS = 50_000;

  private record Tries(int count, long since) {}

  private final int limit;
  private final long windowMs;
  private final Map<String, Tries> tries = new HashMap<>();

  /** Whether the key has used its tries up. */
  public synchronized boolean blocked(String key, long now) {
    Tries t = tries.get(key);
    return t != null && now - t.since() < windowMs && t.count() >= limit;
  }

  /** One more wrong try; the last one allowed starts the wait anew. */
  public synchronized void failed(String key, long now) {
    if (tries.size() >= MAX_KEYS) {
      tries.values().removeIf((t) -> now - t.since() >= windowMs);
      if (tries.size() >= MAX_KEYS) tries.clear();
    }
    Tries t = tries.get(key);
    int count = t == null || now - t.since() >= windowMs ? 1 : t.count() + 1;
    tries.put(key, new Tries(count, now));
  }

  public synchronized void passed(String key) {
    tries.remove(key);
  }
}
