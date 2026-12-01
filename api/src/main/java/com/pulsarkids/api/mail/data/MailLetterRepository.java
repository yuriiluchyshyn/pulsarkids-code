package com.pulsarkids.api.mail.data;

import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MailLetterRepository extends JpaRepository<MailLetter, Long> {
  /** The letters waiting whose time has come, oldest first. */
  @Query("SELECT m FROM MailLetter m WHERE m.status = :status AND m.dueAt <= :now ORDER BY m.id")
  List<MailLetter> findDue(@Param("status") String status, @Param("now") Instant now, Pageable page);

  long countByStatusAndSentAtAfter(String status, Instant since);

  List<MailLetter> findAllByOrderByIdDesc(Pageable page);

  java.util.Optional<MailLetter> findFirstByParentIdAndKindOrderByIdDesc(Integer parentId, String kind);

  /** [status, count] of every letter kept. */
  @Query("SELECT m.status, COUNT(m) FROM MailLetter m GROUP BY m.status")
  List<Object[]> countByStatus();
}
