package com.pulsarkids.api.promo.data;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface PromoRedemptionRepository extends JpaRepository<PromoRedemption, PromoRedemption.Key> {
  /** Every redemption with its account: [promo id, parent id, email, account created, context, redeemed at, children]. */
  @Query(value = """
      SELECT r.promo_id, p.id, p.email, p.created_at, r.context, r.redeemed_at,
             (SELECT COUNT(*) FROM wk_children c WHERE c.parent_id = p.id)
      FROM wk_promo_redemptions r JOIN wk_parents p ON p.id = r.parent_id
      ORDER BY r.redeemed_at DESC""", nativeQuery = true)
  List<Object[]> accounts();
}
