package com.pulsarkids.api.mail.data.digest;

import org.springframework.data.jpa.repository.JpaRepository;

public interface DigestLogRepository extends JpaRepository<DigestLog, DigestLog.Key> {}
