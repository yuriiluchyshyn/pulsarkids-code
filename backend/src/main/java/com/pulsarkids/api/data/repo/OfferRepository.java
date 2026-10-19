package com.pulsarkids.api.data.repo;

import com.pulsarkids.api.data.entity.Offer;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OfferRepository extends JpaRepository<Offer, String> {
  List<Offer> findAllByModeOrderByCreatedAtDesc(String mode);

  /** An offer by its code as a parent's link carries it, on one side of Stripe — Stripe's codes do not care for case. */
  @Query("SELECT o FROM Offer o WHERE lower(o.code) = lower(:code) AND o.mode = :mode")
  Optional<Offer> findByCode(@Param("code") String code, @Param("mode") String mode);
}
