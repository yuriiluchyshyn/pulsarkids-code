package com.pulsarkids.api.common.security;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * The ids seen lately — Stripe's events and invoices, which Stripe may deliver more than once — kept in memory only
 * (nothing of paying is kept in the database). The oldest are forgotten past `capacity`; a restart forgets them all,
 * so a delivery repeated across a restart can be answered twice (the owner chose that over a table, 2026-11-24).
 */
public final class Seen {
  private final Map<String, Boolean> ids;

  public Seen(int capacity) {
    this.ids = new LinkedHashMap<>(capacity, 0.75f, false) {
      @Override
      protected boolean removeEldestEntry(Map.Entry<String, Boolean> eldest) {
        return size() > capacity;
      }
    };
  }

  /** True the first time an id is seen; every later time (and a null id) false. */
  public synchronized boolean first(String id) {
    if (id == null) return false;
    return ids.put(id, Boolean.TRUE) == null;
  }

  /** The id is forgotten — a letter that could not go may be sent when the event comes again. */
  public synchronized void forget(String id) {
    if (id != null) ids.remove(id);
  }
}
