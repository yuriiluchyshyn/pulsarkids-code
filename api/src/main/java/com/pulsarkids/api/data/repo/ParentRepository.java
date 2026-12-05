package com.pulsarkids.api.data.repo;

import com.pulsarkids.api.data.entity.Parent;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ParentRepository extends JpaRepository<Parent, Integer> {
  /** Demo accounts nobody used since `before` (their last visit, or their making): to be deleted (`DemoService.sweep`). */
  @Query("SELECT p.id FROM Parent p WHERE p.confirmedAt IS NULL AND COALESCE(p.lastSeenAt, p.createdAt) < :before")
  List<Integer> unconfirmedUnusedSince(@Param("before") Instant before);

  /** The account of a Stripe customer of the sandbox, or of real money. */
  Optional<Parent> findFirstByStripeCustomerTest(String customerId);

  Optional<Parent> findFirstByStripeCustomerLive(String customerId);

  /** The accounts made before a moment — the founders, here before paying was first switched on. */
  List<Parent> findAllByCreatedAtBefore(java.time.Instant at);

  /** The account that owns this mailbox, however the address was typed: by its key first, by the address as stored otherwise. */
  @Query(
      value = "SELECT * FROM wk_parents WHERE email_key = :key OR email = :email ORDER BY (email_key = :key) DESC, id LIMIT 1",
      nativeQuery = true)
  Optional<Parent> findByMailbox(@Param("key") String key, @Param("email") String email);

  /** Create the account of a mailbox unless one exists already (a double submit); answers how many rows were written. */
  @Modifying
  @Query(
      value = "INSERT INTO wk_parents (email, email_key, signup_source, signup_medium, signup_campaign, signup_link) "
          + "VALUES (:email, :key, :source, :medium, :campaign, :link) ON CONFLICT DO NOTHING",
      nativeQuery = true)
  int insertIfAbsent(
      @Param("email") String email,
      @Param("key") String key,
      @Param("source") String source,
      @Param("medium") String medium,
      @Param("campaign") String campaign,
      @Param("link") String link);

  List<Parent> findAllByOrderByCreatedAtDesc();

  List<Parent> findByTtsKeyIdIsNotNull();

  /** Take a key away from every account but these. */
  @Modifying
  @Query("UPDATE Parent p SET p.ttsKeyId = NULL WHERE p.ttsKeyId = :keyId AND p.id NOT IN :keep")
  int unassignKeyExcept(@Param("keyId") Integer keyId, @Param("keep") Collection<Integer> keep);

  @Modifying
  @Query("UPDATE Parent p SET p.ttsKeyId = NULL WHERE p.ttsKeyId = :keyId")
  int unassignKey(@Param("keyId") Integer keyId);

  @Modifying
  @Query("UPDATE Parent p SET p.ttsKeyId = :keyId WHERE p.id IN :ids")
  int assignKey(@Param("keyId") Integer keyId, @Param("ids") Collection<Integer> ids);

  /** Since when the account's session tokens are taken (`Вийти на всіх пристроях`); null — always. */
  @Query("SELECT p.sessionsFrom FROM Parent p WHERE p.id = :id")
  Optional<java.time.Instant> sessionsFromOf(@Param("id") Integer id);

  @Modifying
  @Query("UPDATE Parent p SET p.sessionsFrom = :from WHERE p.id = :id")
  int endSessionsBefore(@Param("id") Integer id, @Param("from") java.time.Instant from);

  /** The save's version as it is now. */
  @Query("SELECT p.stateVersion FROM Parent p WHERE p.id = :id")
  Optional<Long> stateVersionOf(@Param("id") Integer id);

  /**
   * Move the save to its next version, but only from `expected` (null: from whatever it is). The UPDATE locks the
   * row until the transaction ends, so two saves of one account never interleave. Answers 0 when the save is no
   * longer at `expected`.
   */
  @Modifying
  @Query(
      value = "UPDATE wk_parents SET state_version = state_version + 1 WHERE id = :id AND (CAST(:expected AS BIGINT) IS NULL OR state_version = :expected)",
      nativeQuery = true)
  int bumpStateVersion(@Param("id") Integer id, @Param("expected") Long expected);

  /** Note that the account was just seen — at most once per `since`, so a save every few seconds is not a write every few seconds. */
  @Modifying
  @Query("UPDATE Parent p SET p.lastSeenAt = :now WHERE p.id = :id AND (p.lastSeenAt IS NULL OR p.lastSeenAt < :since)")
  int markSeen(@Param("id") Integer id, @Param("now") java.time.Instant now, @Param("since") java.time.Instant since);

  /** One more sign-in of the parent. */
  @Modifying
  @Query("UPDATE Parent p SET p.logins = p.logins + 1 WHERE p.id = :id")
  int countLogin(@Param("id") Integer id);

  // What of a deleted account the tables would keep after the cascade from wk_parents (`AccountService.deleteParent`):
  // the account's letters and its address. Native SQL, so the data layer needs no module of mail or referrals.

  /** The journal of letters («📬 Пошта»): every letter to or from the account or its address. */
  @Modifying
  @Query(value = "DELETE FROM wk_mail_log WHERE parent_id = :id OR address = :address", nativeQuery = true)
  int forgetLetters(@Param("id") Integer id, @Param("address") String address);

  /** The worksheets' mailing list («📩 Аркуші: пошта»): the mailbox, however its address was typed. */
  @Modifying
  @Query(value = "DELETE FROM wk_sheet_leads WHERE email_key = :key OR lower(email) = :address", nativeQuery = true)
  int forgetSheetLead(@Param("key") String key, @Param("address") String address);

  /** Invitations sent TO the account by other families keep their row (the inviter's gift), not the address and name. */
  @Modifying
  @Query(
      value = "UPDATE wk_referrals SET recipient_email = NULL, recipient_name = NULL "
          + "WHERE invited_parent_id = :id OR lower(recipient_email) = :address",
      nativeQuery = true)
  int forgetInvitations(@Param("id") Integer id, @Param("address") String address);

  @Query(value = "SELECT COUNT(*) FROM wk_mail_log WHERE parent_id = :id OR address = :address", nativeQuery = true)
  long countLetters(@Param("id") Integer id, @Param("address") String address);

  @Query(value = "SELECT COUNT(*) FROM wk_sheet_leads WHERE email_key = :key OR lower(email) = :address", nativeQuery = true)
  long countSheetLeads(@Param("key") String key, @Param("address") String address);

  @Query(
      value = "SELECT COUNT(*) FROM wk_referrals WHERE (invited_parent_id = :id OR lower(recipient_email) = :address) "
          + "AND (recipient_email IS NOT NULL OR recipient_name IS NOT NULL)",
      nativeQuery = true)
  long countInvitations(@Param("id") Integer id, @Param("address") String address);

  /** What goes with the account by the cascade: [children, letters waiting in the outbox, weeks of digests]. */
  @Query(
      value = "SELECT (SELECT COUNT(*) FROM wk_children WHERE parent_id = :id), "
          + "(SELECT COUNT(*) FROM wk_mail_outbox WHERE parent_id = :id AND status = 'pending'), "
          + "(SELECT COUNT(*) FROM wk_digest_log WHERE parent_id = :id)",
      nativeQuery = true)
  List<Object[]> cascadeOf(@Param("id") Integer id);

  /** Accounts each link has brought: [signup_link, count]. */
  @Query("SELECT p.signupLink, COUNT(p) FROM Parent p WHERE p.signupLink IS NOT NULL GROUP BY p.signupLink")
  List<Object[]> countBySignupLink();
}
