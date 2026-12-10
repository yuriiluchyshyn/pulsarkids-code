package com.pulsarkids.api.mail.data.digest;

import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface DigestBaseRepository extends JpaRepository<DigestBase, String> {
  List<DigestBase> findByChildIdIn(Collection<String> childIds);

  /** Children that have no base yet: the next pass takes one, so their first digest tells a real week. */
  @Query(value = "SELECT c.id FROM wk_children c WHERE NOT EXISTS (SELECT 1 FROM wk_digest_base b WHERE b.child_id = c.id)", nativeQuery = true)
  List<String> childrenWithoutBase();
}
