package com.pulsarkids.api.referral.data;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReferralRepository extends JpaRepository<Referral, Integer> {
  Optional<Referral> findByToken(String token);

  List<Referral> findByInviterChildIdOrderByIdAsc(String childId);

  List<Referral> findByInviterChildIdAndPlanetAndSlotAndStatusIn(String childId, int planet, int slot, List<String> statuses);

  long countByInviterChildIdAndCreatedAtAfter(String childId, Instant since);

  List<Referral> findAllByOrderByIdDesc();
}
