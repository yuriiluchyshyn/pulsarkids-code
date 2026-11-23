package com.pulsarkids.api.promo.data;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PromoCodeRepository extends JpaRepository<PromoCode, Integer> {
  @Query(value = "SELECT * FROM wk_promo_codes WHERE upper(code) = upper(:code) LIMIT 1", nativeQuery = true)
  Optional<PromoCode> findByCode(@Param("code") String code);

  List<PromoCode> findAllByOrderByCreatedAtDesc();

  /** One more use, unless the limit is reached — two sign-ups at once cannot both take the last one. Answers the rows changed. */
  @Modifying
  @Query(value = "UPDATE wk_promo_codes SET used_count = used_count + 1 WHERE id = :id AND (max_uses IS NULL OR used_count < max_uses)", nativeQuery = true)
  int use(@Param("id") Integer id);
}
