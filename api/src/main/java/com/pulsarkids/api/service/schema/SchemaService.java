package com.pulsarkids.api.service.schema;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import com.pulsarkids.api.core.child.Pins;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.locks.ReentrantLock;
import javax.sql.DataSource;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * The normalised `wk_` schema — `src/main/resources/db/schema.sql`, written so it
 * can be run again and again (`IF NOT EXISTS`). It is applied once per running
 * instance, before the first connection to the database is handed out
 * (`aspect/SchemaAspect`); Hibernate only maps the tables (`data/<domain>`). There are no migrations: a new column is an
 * `ALTER TABLE … ADD COLUMN IF NOT EXISTS` in that file plus a field of its entity.
 *
 *   wk_parents          parent accounts (email identity) + active child
 *   wk_children         one row per child profile (+ credentials, theme)
 *   wk_child_settings   per-child game + screen-time settings
 *   wk_child_stats      artifacts / tasks / hints counters
 *   wk_child_progress   path step per (module, sub)
 *   wk_child_treasures  collected treasure keys
 *   wk_child_journal    what the child noted in the journal games (core/account/Journal)
 *   wk_milestones       family goals
 *   wk_screen_time      play-time bookkeeping — server-owned, see ScreenTime
 *   wk_tts_keys         Google Speech keys (+ wk_tts_cache — phrases already spoken)
 *   wk_feedback         letters from the public site (+ _parts — attached files
 *                       on their way to the mailbox)
 *   wk_links            the owner's own links, handed out to tell visits apart
 *   wk_visits           arrivals by those links and into the trial game
 *   wk_settings         settings of the whole product (the trial game's length)
 */
@Service
@RequiredArgsConstructor
public class SchemaService {
  private static final String SCHEMA = "/db/schema.sql";

  private final DataSource dataSource;
  /** A lock, not `synchronized`: a virtual thread waiting on a monitor holds its carrier (Java 21), and with two
   *  carriers the first requests after a start then hung the whole API. */
  private final ReentrantLock lock = new ReentrantLock();
  private volatile boolean ready;

  /** Whether this instance has applied the schema already (no lock: asked before every connection). */
  public boolean ready() {
    return ready;
  }

  public void ensure() {
    if (ready) return;
    lock.lock();
    try {
      apply();
    } finally {
      lock.unlock();
    }
  }

  private void apply() {
    if (ready) return;
    String ddl;
    try (InputStream in = SchemaService.class.getResourceAsStream(SCHEMA)) {
      ddl = new String(in.readAllBytes(), StandardCharsets.UTF_8);
    } catch (Exception err) {
      throw new IllegalStateException("schema.sql not read", err);
    }
    try (Connection conn = dataSource.getConnection(); Statement statement = conn.createStatement()) {
      statement.execute(ddl);
      hashPins(conn);
    } catch (SQLException err) {
      // A failure is not remembered: the next request tries again (the database may be back).
      throw new IllegalStateException("schema not applied: " + err.getMessage(), err);
    }
    ready = true;
  }

  /** The PINs kept as they were typed (before 2026-12-02): hashed, and the open ones emptied. */
  private static void hashPins(Connection conn) throws SQLException {
    Map<String, String> open = new HashMap<>();
    try (Statement read = conn.createStatement(); ResultSet rows = read.executeQuery("SELECT id, pin FROM wk_children WHERE pin <> ''")) {
      while (rows.next()) open.put(rows.getString(1), rows.getString(2));
    }
    try (PreparedStatement write = conn.prepareStatement("UPDATE wk_children SET pin_hash = ?, pin = '' WHERE id = ? AND pin = ?")) {
      for (Map.Entry<String, String> row : open.entrySet()) {
        write.setString(1, Pins.hash(row.getValue()));
        write.setString(2, row.getKey());
        write.setString(3, row.getValue());
        write.executeUpdate();
      }
    }
  }
}
