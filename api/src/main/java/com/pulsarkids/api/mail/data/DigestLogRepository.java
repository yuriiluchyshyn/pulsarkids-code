package com.pulsarkids.api.mail.data;

import org.springframework.data.jpa.repository.JpaRepository;

public interface DigestLogRepository extends JpaRepository<DigestLog, DigestLog.Key> {}
