package com.pulsarkids.api.promo.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.data.entity.Parent;
import com.pulsarkids.api.data.repo.ParentRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.promo.PromoFields;
import com.pulsarkids.api.promo.core.PromoRules;
import com.pulsarkids.api.promo.data.PromoCode;
import com.pulsarkids.api.promo.data.PromoCodeRepository;
import com.pulsarkids.api.promo.data.PromoRedemption;
import com.pulsarkids.api.promo.data.PromoRedemptionRepository;
import com.pulsarkids.api.promo.model.PromoAudience;
import com.pulsarkids.api.promo.model.PromoContext;
import com.pulsarkids.api.promo.model.PromoReward;
import com.pulsarkids.api.service.SchemaService;
import com.pulsarkids.api.service.SubscriptionService;
import com.pulsarkids.api.web.HttpError;
import java.time.Instant;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The owner's promo codes and partners' links (spec v2.0 part 3): made on `/admin/promocodes`, taken when a parent
 * signs up by `…/parent-login?promo=CODE` (or types the code on the sign-in page). An account takes one code, once.
 * A lifetime VIP code makes the account's Family a gift for ever (`SubscriptionService.grantVip`); the other kinds are
 * remembered on the account (`wk_parents.promo_id`) for the owner to see which partner brought whom.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PromoService {
  private final PromoCodeRepository codes;
  private final PromoRedemptionRepository redemptions;
  private final ParentRepository parents;
  private final SubscriptionService subscriptions;
  private final SchemaService schema;
  private final TransactionTemplate tx;

  /** A code that can be taken now, or empty. */
  public Optional<PromoCode> takeable(String code) {
    String clean = PromoRules.normalise(code);
    if (clean == null) return Optional.empty();
    schema.ensure();
    Instant now = Instant.now();
    return tx.execute((status) -> codes.findByCode(clean))
        .filter((c) -> PromoRules.takeable(c.isActive(), c.getExpiresAt(), c.getMaxUses(), c.getUsedCount(), now));
  }

  /**
   * An account takes a code at sign-in: only an account that has taken none, only a code that can be taken. Answers
   * what it gave, or null when nothing was taken (never a refusal: a stale link must not stop a parent signing in).
   */
  public PromoReward redeem(int parentId, String code, boolean created) {
    Optional<PromoCode> found = takeable(code);
    if (found.isEmpty()) return null;
    PromoCode promo = found.get();
    PromoReward reward = Wire.of(PromoReward.class, promo.getReward());
    Boolean taken = tx.execute((status) -> {
      Parent parent = parents.findById(parentId).orElse(null);
      if (parent == null || parent.getPromoId() != null || redemptions.existsById(new PromoRedemption.Key(promo.getId(), parentId))) return false;
      if (codes.use(promo.getId()) == 0) return false;
      redemptions.save(new PromoRedemption(promo.getId(), parentId, (created ? PromoContext.REGISTRATION : PromoContext.LOGIN).wire(), Instant.now()));
      parent.setPromoId(promo.getId());
      if (reward == PromoReward.LIFETIME_VIP) {
        parent.setLifetimeVip(true);
        parent.setVipPromoId(promo.getId());
      }
      parents.save(parent);
      return true;
    });
    if (!Boolean.TRUE.equals(taken)) return null;
    if (reward == PromoReward.LIFETIME_VIP) subscriptions.grantVip(parentId, promo.getId(), promo.getCode());
    log.info("[promo] account {} took {} ({})", parentId, promo.getCode(), promo.getReward());
    return reward;
  }

  private static Map<String, Object> view(PromoCode c, List<Map<String, Object>> accounts) {
    return Json.map(
        PromoFields.ID, c.getId(),
        PromoFields.CODE, c.getCode(),
        PromoFields.AUDIENCE, c.getAudience(),
        PromoFields.REWARD, c.getReward(),
        PromoFields.DISCOUNT_PERCENT, c.getDiscountPercent(),
        PromoFields.TRIAL_DAYS, c.getTrialDays(),
        PromoFields.OFFER_CODE, c.getOfferCode(),
        PromoFields.MAX_USES, c.getMaxUses(),
        PromoFields.USED, c.getUsedCount(),
        PromoFields.NOTE, c.getNote(),
        PromoFields.ACTIVE, c.isActive(),
        PromoFields.EXPIRES_AT, Json.iso(c.getExpiresAt()),
        PromoFields.CREATED_AT, Json.iso(c.getCreatedAt()),
        PromoFields.ACCOUNTS, accounts);
  }

  /** Every code, newest first, with the accounts that took it. */
  public List<Map<String, Object>> list() {
    schema.ensure();
    return tx.execute((status) -> {
      Map<Integer, List<Map<String, Object>>> byCode = new HashMap<>();
      for (Object[] row : redemptions.accounts()) {
        byCode.computeIfAbsent(((Number) row[0]).intValue(), (k) -> new ArrayList<>()).add(Json.map(
            PromoFields.ID, ((Number) row[1]).intValue(),
            PromoFields.EMAIL, row[2],
            PromoFields.REGISTERED_AT, Json.iso(asInstant(row[3])),
            PromoFields.CONTEXT, row[4],
            PromoFields.REDEEMED_AT, Json.iso(asInstant(row[5])),
            PromoFields.CHILDREN, ((Number) row[6]).intValue()));
      }
      return codes.findAllByOrderByCreatedAtDesc().stream().map((c) -> view(c, byCode.getOrDefault(c.getId(), List.of()))).toList();
    });
  }

  private static Instant asInstant(Object value) {
    if (value instanceof Instant instant) return instant;
    if (value instanceof java.sql.Timestamp ts) return ts.toInstant();
    if (value instanceof java.time.OffsetDateTime odt) return odt.toInstant();
    return null;
  }

  private static Integer intOrNull(JsonNode node) {
    return Json.isInt(node) ? (int) Json.intOf(node) : null;
  }

  /** Makes a code, or changes the one `id` names. Refuses 400 `invalid_promo`, 409 `promo_taken`, 404 `promo_not_found`. */
  public void save(JsonNode body) {
    schema.ensure();
    String code = PromoRules.normalise(Json.text(Json.at(body, PromoFields.CODE)));
    PromoAudience audience = Wire.of(PromoAudience.class, Json.at(body, PromoFields.AUDIENCE));
    PromoReward reward = Wire.of(PromoReward.class, Json.at(body, PromoFields.REWARD));
    Integer percent = intOrNull(Json.at(body, PromoFields.DISCOUNT_PERCENT));
    Integer days = intOrNull(Json.at(body, PromoFields.TRIAL_DAYS));
    Integer maxUses = intOrNull(Json.at(body, PromoFields.MAX_USES));
    String note = Json.text(Json.at(body, PromoFields.NOTE));
    String offer = Json.text(Json.at(body, PromoFields.OFFER_CODE));
    String expires = Json.text(Json.at(body, PromoFields.EXPIRES_AT));
    JsonNode active = Json.at(body, PromoFields.ACTIVE);
    if (code == null || audience == null || !PromoRules.fits(reward, percent, days, maxUses)) throw new HttpError(ApiError.INVALID_PROMO);
    if (note != null && note.length() > PromoRules.MAX_NOTE) throw new HttpError(ApiError.INVALID_PROMO);
    Instant until;
    try {
      until = expires == null || expires.isBlank() ? null : Instant.parse(expires.strip());
    } catch (DateTimeParseException err) {
      throw new HttpError(ApiError.INVALID_PROMO);
    }
    Integer id = intOrNull(Json.at(body, PromoFields.ID));
    tx.executeWithoutResult((status) -> {
      PromoCode same = codes.findByCode(code).orElse(null);
      if (same != null && !same.getId().equals(id)) throw new HttpError(ApiError.PROMO_TAKEN);
      PromoCode row = id == null ? new PromoCode() : codes.findById(id).orElseThrow(() -> new HttpError(ApiError.PROMO_NOT_FOUND));
      row.setCode(code);
      row.setAudience(audience.wire());
      row.setReward(reward.wire());
      row.setDiscountPercent(reward == PromoReward.PERCENT_DISCOUNT ? percent : reward == PromoReward.ZERO_PRICE_CHECKOUT ? Integer.valueOf(100) : null);
      row.setTrialDays(reward == PromoReward.EXTENDED_TRIAL ? days : null);
      row.setOfferCode(offer == null || offer.isBlank() || reward == PromoReward.LIFETIME_VIP ? null : offer.strip());
      row.setMaxUses(maxUses);
      row.setNote(note == null ? "" : note.strip());
      row.setExpiresAt(until);
      if (active.isBoolean()) row.setActive(active.booleanValue());
      codes.save(row);
    });
  }

  /** Switches a code on or off (a code is never deleted: the accounts it brought keep pointing at it). */
  public void setActive(int id, boolean on) {
    schema.ensure();
    tx.executeWithoutResult((status) -> {
      PromoCode row = codes.findById(id).orElseThrow(() -> new HttpError(ApiError.PROMO_NOT_FOUND));
      row.setActive(on);
      codes.save(row);
    });
  }
}
