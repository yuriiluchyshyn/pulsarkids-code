package com.pulsarkids.api.referral.service;

import com.pulsarkids.api.core.Emails;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.data.entity.Child;
import com.pulsarkids.api.data.entity.Parent;
import com.pulsarkids.api.data.repo.ChildRepository;
import com.pulsarkids.api.data.repo.ParentRepository;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.mail.service.MailOutbox;
import com.pulsarkids.api.mail.service.MailSubscriptions;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.referral.ReferralFields;
import com.pulsarkids.api.referral.core.ReferralRules;
import com.pulsarkids.api.referral.data.Referral;
import com.pulsarkids.api.referral.data.ReferralRepository;
import com.pulsarkids.api.referral.model.GiftState;
import com.pulsarkids.api.referral.model.ReferralChannel;
import com.pulsarkids.api.referral.model.ReferralStatus;
import com.pulsarkids.api.referral.model.RewardType;
import com.pulsarkids.api.service.Messages;
import com.pulsarkids.api.service.SchemaService;
import com.pulsarkids.api.web.HttpError;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * «Подарунки друзів» (spec v3.0): three gifts on every planet of a child's world. The parents invite a family (our
 * email, an SMS from their phone, the copied text, a messenger, a QR code); when that family signs up through the
 * link and makes a child's profile, the gift is ready, and the child opens it. A new invitation for the same gift
 * expires the one before — signing up by the old link is still allowed, it just does not count.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ReferralService {
  private static final List<String> OPEN = List.of(ReferralStatus.SENT.wire(), ReferralStatus.CLICKED.wire());

  private final ReferralRepository referrals;
  private final ChildRepository children;
  private final ParentRepository parents;
  private final MailOutbox outbox;
  private final MailSubscriptions subscriptions;
  private final Messages messages;
  private final SchemaService schema;
  private final TransactionTemplate tx;

  /** The invitations whose family has signed up and made a child's profile since: the gift is ready. */
  private void completeWaiting(List<Referral> rows) {
    Instant now = Instant.now();
    for (Referral r : rows) {
      if (r.getInvitedParentId() == null || !ReferralRules.open(r.getStatus())) continue;
      if (children.countByParentId(r.getInvitedParentId()) == 0) continue;
      r.setStatus(ReferralStatus.COMPLETED.wire());
      r.setCompletedAt(now);
      referrals.save(r);
    }
  }

  /** Every gift of every planet of a child, with what the child sees of it (the newest invitation decides). */
  public Map<String, Object> gifts(String childId) {
    schema.ensure();
    return tx.execute((status) -> {
      List<Referral> rows = referrals.findByInviterChildIdOrderByIdAsc(childId);
      completeWaiting(rows);
      Map<String, Referral> newest = new HashMap<>();
      for (Referral r : rows) newest.put(r.getPlanet() + ":" + r.getSlot(), r);
      List<Map<String, Object>> out = new ArrayList<>();
      for (Referral r : newest.values()) {
        GiftState state = ReferralRules.stateOf(r.getStatus());
        if (state == GiftState.LOCKED) continue;
        out.add(Json.map(ReferralFields.PLANET, r.getPlanet(), ReferralFields.SLOT, r.getSlot(), ReferralFields.STATE, state.wire(),
            ReferralFields.RECIPIENT_NAME, r.getRecipientName()));
      }
      return Json.map(ReferralFields.GIFTS, out);
    });
  }

  /** What was sent: the link and its token. */
  public record Sent(String token, String url) {}

  /**
   * The parents invite a family for one gift. Refuses 400 `invalid_referral`, 429 `referral_limit`. An email goes
   * through the outbox (unless the address asked for no letters); the other ways are the browser's, given the link.
   */
  public Sent send(int parentId, String childId, int planet, int slot, ReferralChannel channel, String recipientName, String recipientCall, String recipientEmail, String giftName, Lang lang) {
    if (!ReferralRules.validSlot(planet, slot) || channel == null) throw new HttpError(ApiError.INVALID_REFERRAL);
    String email = recipientEmail == null ? null : Emails.normalise(recipientEmail);
    if (channel == ReferralChannel.EMAIL && !Emails.isValid(email)) throw new HttpError(ApiError.INVALID_REFERRAL);
    String name = ReferralRules.cleanName(recipientName);
    String call = name == null ? null : ReferralRules.cleanName(recipientCall);
    String gift = ReferralRules.cleanName(giftName);
    schema.ensure();
    Referral made = tx.execute((status) -> {
      if (referrals.countByInviterChildIdAndCreatedAtAfter(childId, Instant.now().minus(Duration.ofDays(1))) >= ReferralRules.DAILY_LIMIT) {
        throw new HttpError(ApiError.REFERRAL_LIMIT);
      }
      Referral row = new Referral();
      row.setToken(ReferralRules.token());
      row.setInviterParentId(parentId);
      row.setInviterChildId(childId);
      row.setRewardType(RewardType.PLANET_LANDMARK_UNLOCK.wire());
      row.setPlanet(planet);
      row.setSlot(slot);
      row.setRecipientName(name);
      row.setRecipientEmail(channel == ReferralChannel.EMAIL ? email : null);
      row.setChannel(channel.wire());
      row.setLocale(lang.wire());
      row.setStatus(ReferralStatus.SENT.wire());
      Referral saved = referrals.save(row);
      // «Надіслати ще раз»: the invitation before for this gift no longer counts.
      for (Referral old : referrals.findByInviterChildIdAndPlanetAndSlotAndStatusIn(childId, planet, slot, OPEN)) {
        if (old.getId().equals(saved.getId())) continue;
        old.setStatus(ReferralStatus.EXPIRED.wire());
        old.setExpiredAt(Instant.now());
        old.setSupersededById(saved.getId());
        referrals.save(old);
      }
      return saved;
    });
    String url = MailLinks.invite(made.getToken());
    if (channel == ReferralChannel.EMAIL && !subscriptions.isSuppressed(email)) {
      String childName = children.findById(childId).map(Child::getName).orElse("");
      outbox.queue(letter(email, childName, call != null ? call : name, gift == null ? "" : gift, url, lang));
    }
    return new Sent(made.getToken(), url);
  }

  private MailOutbox.Letter letter(String to, String child, String friend, String gift, String url, Lang lang) {
    String subject = messages.text(MailText.REFERRAL_SUBJECT.getKey(), lang, child, gift);
    List<MailHtml.Block> blocks = List.of(
        new MailHtml.Heading(messages.text(MailText.REFERRAL_TITLE.getKey(), lang, child)),
        new MailHtml.Para(friend == null ? messages.text(MailText.REFERRAL_HELLO.getKey(), lang) : messages.text(MailText.REFERRAL_HELLO_NAMED.getKey(), lang, friend)),
        new MailHtml.Para(messages.text(MailText.REFERRAL_BODY.getKey(), lang, child, gift)),
        new MailHtml.Para(messages.text(MailText.REFERRAL_HOW.getKey(), lang, child)),
        new MailHtml.Button(messages.text(MailText.REFERRAL_CTA.getKey(), lang, child), url),
        new MailHtml.Small(messages.text(MailText.REFERRAL_WHY.getKey(), lang, child), null, null),
        new MailHtml.Small(messages.text(MailText.REFERRAL_STOP.getKey(), lang), messages.text(MailText.FOOTER_UNSUBSCRIBE.getKey(), lang), MailLinks.stopFor(to)));
    return new MailOutbox.Letter(MailKind.REFERRAL, null, to, lang, subject, MailHtml.text(blocks), MailHtml.page(lang.wire(), subject, blocks), MailLinks.oneClickStop(to));
  }

  /** The child opens a ready gift: it stands on the planet. Refuses 409 `referral_not_ready`. */
  public void claim(String childId, int planet, int slot) {
    if (!ReferralRules.validSlot(planet, slot)) throw new HttpError(ApiError.INVALID_REFERRAL);
    schema.ensure();
    tx.executeWithoutResult((status) -> {
      List<Referral> rows = referrals.findByInviterChildIdOrderByIdAsc(childId);
      completeWaiting(rows);
      Referral ready = rows.stream().filter((r) -> r.getPlanet() == planet && r.getSlot() == slot && ReferralStatus.COMPLETED.wire().equals(r.getStatus())).reduce((a, b) -> b).orElse(null);
      if (ready == null) throw new HttpError(ApiError.REFERRAL_NOT_READY);
      ready.setStatus(ReferralStatus.CLAIMED.wire());
      ready.setClaimedAt(Instant.now());
      referrals.save(ready);
    });
  }

  /** What a link says, for the sign-in page's banner; its first opening is noted (`clicked`). */
  public Map<String, Object> invite(String token) {
    schema.ensure();
    return tx.execute((status) -> {
      Optional<Referral> found = token == null ? Optional.empty() : referrals.findByToken(token.strip());
      if (found.isEmpty()) return Json.map(ReferralFields.VALID, false, ReferralFields.EXPIRED, false, ReferralFields.CHILD_NAME, null);
      Referral r = found.get();
      boolean open = ReferralRules.open(r.getStatus());
      if (ReferralStatus.SENT.wire().equals(r.getStatus())) {
        r.setStatus(ReferralStatus.CLICKED.wire());
        r.setClickedAt(Instant.now());
        referrals.save(r);
      }
      String child = children.findById(r.getInviterChildId()).map(Child::getName).orElse(null);
      return Json.map(ReferralFields.VALID, open, ReferralFields.EXPIRED, ReferralStatus.EXPIRED.wire().equals(r.getStatus()), ReferralFields.CHILD_NAME, child);
    });
  }

  /**
   * A parent signed in with an invitation (`POST /api/auth/login { ref }`): a NEW account that is not the inviter's
   * own is the invited family; the gift becomes ready once it has a child's profile. Answers whether it counted.
   */
  public boolean joined(String token, int parentId, boolean created) {
    if (token == null || token.isBlank() || !created) return false;
    schema.ensure();
    return Boolean.TRUE.equals(tx.execute((status) -> referrals.findByToken(token.strip()).map((r) -> {
      if (!ReferralRules.open(r.getStatus()) || r.getInviterParentId() == parentId || r.getInvitedParentId() != null) return false;
      r.setInvitedParentId(parentId);
      if (r.getClickedAt() == null) r.setClickedAt(Instant.now());
      r.setStatus(ReferralStatus.CLICKED.wire());
      referrals.save(r);
      return true;
    }).orElse(false)));
  }

  /** The admin's «Запрошення»: the numbers and every invitation. */
  public Map<String, Object> admin() {
    schema.ensure();
    return tx.execute((status) -> {
      List<Referral> rows = referrals.findAllByOrderByIdDesc();
      completeWaiting(rows);
      Map<Integer, Parent> people = new HashMap<>();
      for (Parent p : parents.findAllById(rows.stream().flatMap((r) -> java.util.stream.Stream.of(r.getInviterParentId(), r.getInvitedParentId())).filter(java.util.Objects::nonNull).distinct().toList())) people.put(p.getId(), p);
      Map<String, Child> kids = new HashMap<>();
      for (Child c : children.findAllById(rows.stream().map(Referral::getInviterChildId).distinct().toList())) kids.put(c.getId(), c);
      Map<ReferralStatus, Integer> counts = new EnumMap<>(ReferralStatus.class);
      for (ReferralStatus s : ReferralStatus.values()) counts.put(s, 0);
      List<Map<String, Object>> out = new ArrayList<>();
      for (Referral r : rows) {
        ReferralStatus s = com.pulsarkids.api.model.Wire.of(ReferralStatus.class, r.getStatus());
        if (s != null) counts.merge(s, 1, Integer::sum);
        Parent inviter = people.get(r.getInviterParentId());
        Parent invited = r.getInvitedParentId() == null ? null : people.get(r.getInvitedParentId());
        Child kid = kids.get(r.getInviterChildId());
        out.add(Json.map(
            ReferralFields.ID, r.getId(),
            ReferralFields.CREATED_AT, Json.iso(r.getCreatedAt()),
            ReferralFields.EXPIRED_AT, Json.iso(r.getExpiredAt()),
            ReferralFields.INVITER_PARENT_ID, r.getInviterParentId(),
            ReferralFields.INVITER_EMAIL, inviter == null ? null : inviter.getEmail(),
            ReferralFields.CHILD_NAME, kid == null ? null : kid.getName(),
            ReferralFields.CHILD_NICKNAME, kid == null ? null : kid.getNickname(),
            ReferralFields.PLANET, r.getPlanet(),
            ReferralFields.SLOT, r.getSlot(),
            ReferralFields.REWARD_TYPE, r.getRewardType(),
            ReferralFields.CHANNEL, r.getChannel(),
            ReferralFields.RECIPIENT_NAME, r.getRecipientName(),
            ReferralFields.RECIPIENT_EMAIL, r.getRecipientEmail(),
            ReferralFields.LOCALE, r.getLocale(),
            ReferralFields.STATUS, r.getStatus(),
            ReferralFields.INVITED_EMAIL, invited == null ? null : invited.getEmail(),
            ReferralFields.INVITED_AT, invited == null ? null : Json.iso(invited.getCreatedAt()),
            ReferralFields.COMPLETED_AT, Json.iso(r.getCompletedAt()),
            ReferralFields.CLAIMED_AT, Json.iso(r.getClaimedAt())));
      }
      Map<String, Object> numbers = new LinkedHashMap<>();
      numbers.put(ReferralFields.TOTAL, rows.size());
      counts.forEach((k, v) -> numbers.put(k.wire(), v));
      int done = counts.get(ReferralStatus.COMPLETED) + counts.get(ReferralStatus.CLAIMED);
      numbers.put(ReferralFields.CONVERSION, rows.isEmpty() ? 0 : Math.round(done * 1000.0 / rows.size()) / 10.0);
      return Json.map(ReferralFields.COUNTS, numbers, ReferralFields.REFERRALS, out);
    });
  }
}
