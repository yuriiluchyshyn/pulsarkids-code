package com.pulsarkids.api.data.child.profile;

import java.util.Collection;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChildRepository extends JpaRepository<Child, String> {
  List<Child> findByParentIdOrderBySortIndexAscCreatedAtAsc(Integer parentId);

  /** The families with a child made since a moment (the second activation letter's candidates). */
  @Query("SELECT DISTINCT c.parentId FROM Child c WHERE c.createdAt > :since")
  List<Integer> parentsWithChildSince(@Param("since") java.time.Instant since);

  List<Child> findAllByOrderByParentIdAscSortIndexAscCreatedAtAsc();

  boolean existsByIdAndParentId(String id, Integer parentId);

  /**
   * The child, locked until the transaction ends (`SELECT … FOR UPDATE`): two saves of one child's play wait for
   * each other, so the second never deletes-and-inserts its progress over the first one's fresh rows (duplicate key).
   */
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("SELECT c FROM Child c WHERE c.id = :id")
  Optional<Child> lock(@Param("id") String id);

  /** Since when the child's session tokens are taken (its own «Вийти на всіх пристроях»); null — always. */
  @Query("SELECT c.sessionsFrom FROM Child c WHERE c.id = :id")
  java.util.Optional<java.time.Instant> sessionsFromOf(@Param("id") String id);

  @Modifying
  @Query("UPDATE Child c SET c.sessionsFrom = :from WHERE c.id = :id AND c.parentId = :parentId")
  int endSessionsBefore(@Param("id") String id, @Param("parentId") Integer parentId, @Param("from") java.time.Instant from);

  /** How many child profiles an account has. */
  long countByParentId(Integer parentId);

  /** Does any of these ids name a child of ANOTHER account? */
  boolean existsByIdInAndParentIdNot(Collection<String> ids, Integer parentId);

  /** A child is found by its nickname or its email, in any case. */
  @Query("SELECT c FROM Child c WHERE LOWER(c.nickname) = :identifier OR LOWER(c.email) = :identifier")
  List<Child> findByLogin(@Param("identifier") String identifier);

  /** Is the nickname taken by any child? */
  @Query("SELECT COUNT(c) > 0 FROM Child c WHERE LOWER(c.nickname) = :nickname")
  boolean nicknameTaken(@Param("nickname") String nickname);

  /** Is the nickname taken by a child of ANOTHER account? */
  @Query("SELECT COUNT(c) > 0 FROM Child c WHERE LOWER(c.nickname) = :nickname AND c.parentId <> :exceptParentId")
  boolean nicknameTakenByOther(@Param("nickname") String nickname, @Param("exceptParentId") Integer exceptParentId);

  /** The children a save no longer lists are gone, with everything of theirs (the tables cascade). */
  @Modifying
  @Query("DELETE FROM Child c WHERE c.parentId = :parentId AND c.id NOT IN :keep")
  int deleteOthers(@Param("parentId") Integer parentId, @Param("keep") Collection<String> keep);

  @Modifying
  @Query("DELETE FROM Child c WHERE c.parentId = :parentId")
  int deleteAllOf(@Param("parentId") Integer parentId);

  /** These children of the account are gone, with everything of theirs (the tables cascade); another account's are untouched. */
  @Modifying
  @Query("DELETE FROM Child c WHERE c.parentId = :parentId AND c.id IN :ids")
  int deleteSome(@Param("parentId") Integer parentId, @Param("ids") Collection<String> ids);
}
