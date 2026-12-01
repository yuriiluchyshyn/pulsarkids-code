package com.pulsarkids.api.mail.data;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MailAnswerRepository extends JpaRepository<MailAnswerEntry, MailAnswerEntry.Key> {
  List<MailAnswerEntry> findAllByOrderByAnsweredAtDesc();
}
