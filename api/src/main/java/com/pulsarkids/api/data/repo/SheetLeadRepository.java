package com.pulsarkids.api.data.repo;

import com.pulsarkids.api.data.entity.SheetLead;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface SheetLeadRepository extends JpaRepository<SheetLead, Long> {
  /** A mailbox is kept once: the first time it was left. */
  @Modifying
  @Transactional
  @Query(
      value = "INSERT INTO wk_sheet_leads (email, email_key, lang, country, page, source, link_code) "
          + "VALUES (:email, :key, :lang, :country, :page, :source, :link) ON CONFLICT (email_key) DO NOTHING",
      nativeQuery = true)
  int insertIfAbsent(
      @Param("email") String email,
      @Param("key") String key,
      @Param("lang") String lang,
      @Param("country") String country,
      @Param("page") String page,
      @Param("source") String source,
      @Param("link") String link);

  List<SheetLead> findTop5000ByOrderByCreatedAtDesc();
}
