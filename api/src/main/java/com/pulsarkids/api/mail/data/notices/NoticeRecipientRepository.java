package com.pulsarkids.api.mail.data.notices;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NoticeRecipientRepository extends JpaRepository<NoticeRecipient, NoticeRecipient.Key> {
  @Query("SELECT r FROM NoticeRecipient r WHERE r.id.noticeId = :notice ORDER BY r.id.parentId")
  List<NoticeRecipient> ofNotice(@Param("notice") String notice);

  @Query("SELECT r FROM NoticeRecipient r WHERE r.id.parentId = :parent AND r.readAt IS NULL")
  List<NoticeRecipient> unreadOf(@Param("parent") int parent);
}
