package com.pulsarkids.api.data.repo;

import com.pulsarkids.api.data.entity.BillingAccount;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BillingAccountRepository extends JpaRepository<BillingAccount, BillingAccount.Key> {
  Optional<BillingAccount> findFirstByStripeSubscriptionId(String subscriptionId);

  List<BillingAccount> findAllByMode(String mode);

  List<BillingAccount> findAllByParentId(Integer parentId);

  /**
   * The account's row on one side of Stripe, made unless it is there — two requests at once cannot both make it.
   * A new row takes from the account's row on the other side what is not Stripe's: the free plan chosen and the
   * owner's gift, so a family keeps them when the owner moves from the sandbox to real money.
   */
  @Modifying
  @Query(value = """
      INSERT INTO wk_billing_accounts (parent_id, mode, plan, gift, chosen_at)
      SELECT :parentId, :mode, other.plan, other.gift, other.chosen_at
      FROM (SELECT 1) AS one
      LEFT JOIN LATERAL (
        SELECT CASE WHEN plan = 'free' THEN 'free' END AS plan,
               CASE WHEN gift = 'admin' THEN 'admin' END AS gift,
               CASE WHEN plan = 'free' THEN chosen_at END AS chosen_at
        FROM wk_billing_accounts WHERE parent_id = :parentId AND mode <> :mode LIMIT 1
      ) AS other ON TRUE
      ON CONFLICT DO NOTHING""", nativeQuery = true)
  int insertIfAbsent(@Param("parentId") Integer parentId, @Param("mode") String mode);
}
