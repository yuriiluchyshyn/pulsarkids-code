package com.pulsarkids.api.mail.data;

import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MailEntryRepository extends JpaRepository<MailEntry, Long>, JpaSpecificationExecutor<MailEntry> {
  List<MailEntry> findByParentIdAndKindInOrderByCreatedAtAsc(Integer parentId, Collection<String> kinds);

  List<MailEntry> findByKindAndStatus(String kind, String status);

  List<MailEntry> findByParentIdAndDirectionOrderByCreatedAtAsc(Integer parentId, String direction);

  /** When each account's last letter of these kinds went: [parent id, moment]. */
  @Query("SELECT e.parentId, MAX(e.createdAt) FROM MailEntry e WHERE e.parentId IN :parents AND e.kind IN :kinds AND e.status = 'sent' GROUP BY e.parentId")
  List<Object[]> lastOf(@Param("parents") Collection<Integer> parents, @Param("kinds") Collection<String> kinds);

  /** [parent id, kind] of every letter of these kinds that went out. */
  @Query("SELECT e.parentId, e.kind FROM MailEntry e WHERE e.kind IN :kinds AND e.status = 'sent' AND e.direction = 'out' AND e.parentId IS NOT NULL")
  List<Object[]> sentOf(@Param("kinds") Collection<String> kinds);

  /** [parent id, moment] of every letter of these kinds that went out since a moment. */
  @Query("SELECT e.parentId, e.kind, e.createdAt FROM MailEntry e WHERE e.kind IN :kinds AND e.status = 'sent' AND e.direction = 'out' AND e.parentId IS NOT NULL AND e.createdAt >= :since")
  List<Object[]> sentSince(@Param("kinds") Collection<String> kinds, @Param("since") java.time.Instant since);

  /** Whether a letter of this kind, with this very subject, went out to an account since a moment. */
  boolean existsByParentIdAndKindAndSubjectAndStatusAndDirectionAndCreatedAtAfter(Integer parentId, String kind, String subject, String status, String direction, java.time.Instant since);

  boolean existsByResendIdAndDirection(String resendId, String direction);

  /** A letter taken by Brevo and given back by the recipient's mail since. */
  boolean existsByParentIdAndKindAndStatusAndResendIdNotNullAndCreatedAtAfter(Integer parentId, String kind, String status, java.time.Instant since);

  @Modifying
  @Query("UPDATE MailEntry e SET e.status = 'failed', e.error = :why WHERE e.resendId = :id AND e.direction = 'out'")
  int gaveBack(@Param("id") String id, @Param("why") String why);

  List<MailEntry> findByAddressOrderByCreatedAtAsc(String address);

  /** The ids in Brevo of the letters of a kind handed over for an account since a moment. */
  @Query("SELECT e.resendId FROM MailEntry e WHERE e.parentId = :parentId AND e.kind = :kind AND e.createdAt >= :since AND e.resendId IS NOT NULL")
  List<String> handedOver(@Param("parentId") int parentId, @Param("kind") String kind, @Param("since") java.time.Instant since);

  /**
   * One row per conversation, newest first: [address, parent id, last subject, last at, letters out, letters in,
   * unread received, last direction].
   */
  @Query(value = """
      SELECT l.address, MAX(l.parent_id), (ARRAY_AGG(l.subject ORDER BY l.created_at DESC))[1], MAX(l.created_at),
             COUNT(*) FILTER (WHERE l.direction = 'out'), COUNT(*) FILTER (WHERE l.direction = 'in'),
             COUNT(*) FILTER (WHERE l.direction = 'in' AND l.read_at IS NULL),
             (ARRAY_AGG(l.direction ORDER BY l.created_at DESC))[1]
      FROM wk_mail_log l GROUP BY l.address ORDER BY MAX(l.created_at) DESC LIMIT 500""", nativeQuery = true)
  List<Object[]> threads();

  @Modifying
  @Query(value = "UPDATE wk_mail_log SET read_at = now() WHERE address = :address AND direction = 'in' AND read_at IS NULL", nativeQuery = true)
  int markRead(@Param("address") String address);

  @Query(value = "SELECT COUNT(*) FROM wk_mail_log WHERE direction = 'in' AND read_at IS NULL", nativeQuery = true)
  long unread();
}
