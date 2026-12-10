package com.pulsarkids.api.mail.service.delivery;

import com.pulsarkids.api.mail.model.MailKind;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** The letters a family got lately, by account — what keeps a programme's next letter away (`Discover.GAP`). */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class RecentLetters {

  /**
   * Spreads the journal's rows (`parent id, kind, sent at`) into every letter of each account (`others`) and the
   * tips among them (`tips`).
   */
  public static void spread(List<Object[]> rows, Set<MailKind> tipKinds, Map<Integer, List<Instant>> others, Map<Integer, List<Instant>> tips) {
    for (Object[] row : rows) {
      Integer parentId = (Integer) row[0];
      Instant at = (Instant) row[2];
      others.computeIfAbsent(parentId, (key) -> new ArrayList<>()).add(at);
      if (tipKinds.stream().anyMatch((kind) -> kind.wire().equals(row[1]))) tips.computeIfAbsent(parentId, (key) -> new ArrayList<>()).add(at);
    }
  }
}
