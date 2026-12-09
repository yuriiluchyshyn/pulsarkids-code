package com.pulsarkids.api.mail.service;

import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.brevo.Mail;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.service.schema.SchemaService;
import com.pulsarkids.api.model.billing.ConsentBasis;
import com.pulsarkids.api.mail.model.MailSwitch;
import com.pulsarkids.api.service.account.AccountService;
import java.time.Duration;
import java.time.Instant;
import java.util.EnumMap;
import java.util.Map;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * A parent's mail switches — the cabinet's «Розсилка» — kept in Brevo's lists (`MailSwitches`), the proof of consent
 * to offers, and the time zone the digest is timed by. Brevo out of reach — `MailSwitches.Unavailable`.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MailSubscriptions {
  private static final char AT = '@';
  private static final String HIDDEN = "•••";

  private final ParentRepository parents;
  private final com.pulsarkids.api.mail.data.MailEntryRepository journal;
  private final SchemaService schema;
  private final TransactionTemplate tx;
  private final MailSwitches switches;

  /** `m•••@gmail.com` — what a page opened by a letter's link shows of the address (the link may have been forwarded). */
  static String masked(String email) {
    if (email == null) return null;
    int at = email.indexOf(AT);
    return at <= 0 ? HIDDEN : email.charAt(0) + HIDDEN + email.substring(at);
  }

  private Map<String, Object> view(Parent parent, boolean byLink) {
    Set<MailSwitch> on = switches.of(parent);
    boolean offers = on.contains(MailSwitch.OFFERS);
    return Json.map(
        MailFields.EMAIL, byLink ? masked(parent.getEmail()) : parent.getEmail(),
        MailFields.DIGEST, on.contains(MailSwitch.DIGEST),
        MailFields.MARKETING, on.contains(MailSwitch.NEWS),
        MailFields.OFFERS, offers,
        MailFields.LOCKED_GAMES, on.contains(MailSwitch.LOCKED_GAMES),
        MailFields.TIME_ZONE, parent.getTimeZone(),
        MailFields.ASK_OFFERS, offers && parent.getOfferConsentAt() == null && !EngagementService.accountOf(parent, offers).existing(),
        MailFields.OFFERS_BY_DEFAULT, !Engagement.consentNeeded(parent.getCountry()));
  }

  /** The switches of an account; null when there is no such account. */
  public Map<String, Object> read(long parentId, boolean byLink) {
    schema.ensure();
    return tx.execute((status) -> parents.findById((int) parentId).map((p) -> view(p, byLink)).orElse(null));
  }

  /** Sets what is given (null — left alone); answers the switches as they are now, null for no account. */
  public Map<String, Object> update(long parentId, Boolean digest, Boolean marketing, Boolean offers, Boolean lockedGames, String timeZone, boolean byLink) {
    schema.ensure();
    return tx.execute((status) -> parents.findById((int) parentId).map((p) -> {
      Map<MailSwitch, Boolean> changes = new EnumMap<>(MailSwitch.class);
      if (digest != null) changes.put(MailSwitch.DIGEST, digest);
      if (marketing != null) changes.put(MailSwitch.NEWS, marketing);
      if (offers != null) changes.put(MailSwitch.OFFERS, offers);
      if (lockedGames != null) changes.put(MailSwitch.LOCKED_GAMES, lockedGames);
      switches.set(p, changes);
      if (Boolean.FALSE.equals(digest)) recall(p.getId());
      if (offers != null) {
        // An answer of the parents' own, in the cabinet or by a letter's link: «yes» is their consent, «no» takes it back.
        boolean fresh = offers && p.getOfferConsentAt() == null;
        p.setOfferConsentAt(offers ? (fresh ? Instant.now() : p.getOfferConsentAt()) : null);
        p.setOfferConsentBasis(offers ? (fresh ? ConsentBasis.ANSWER.wire() : p.getOfferConsentBasis()) : null);
      }
      if (timeZone != null && Digest.knownZone(timeZone)) p.setTimeZone(timeZone.strip());
      parents.save(p);
      return view(p, byLink);
    }).orElse(null));
  }

  /** The sign-up's answer: tips, offers and news in Brevo's lists or out of them. */
  @EventListener
  public void answered(AccountService.LettersAnswered answer) {
    try {
      switches.set(answer.parent(), Map.of(MailSwitch.OFFERS, answer.offers(), MailSwitch.NEWS, answer.offers()));
    } catch (MailSwitches.Unavailable err) {
      log.error("[mail] the sign-up's answer about letters not put in Brevo for account {}", answer.parent().getId());
    }
  }

  /** A digest Brevo was given and has not sent yet is taken back. */
  private void recall(int parentId) {
    Instant since = Instant.now().minus(Duration.ofHours(2));
    journal.handedOver(parentId, MailKind.DIGEST.wire(), since).forEach(Mail::cancel);
  }

  /** The one-click unsubscribe of a letter: that kind of letter off (every kind, for a kind not named). */
  public boolean unsubscribe(long parentId, MailKind kind) {
    schema.ensure();
    return Boolean.TRUE.equals(tx.execute((status) -> parents.findById((int) parentId).map((p) -> {
      MailSwitch only = MailSwitch.of(kind);
      Map<MailSwitch, Boolean> off = new EnumMap<>(MailSwitch.class);
      for (MailSwitch one : MailSwitch.values()) if (kind == null || one == only) off.put(one, false);
      switches.set(p, off);
      if (off.containsKey(MailSwitch.DIGEST)) recall(p.getId());
      if (off.containsKey(MailSwitch.OFFERS)) {
        p.setOfferConsentAt(null);
        p.setOfferConsentBasis(null);
        parents.save(p);
      }
      return true;
    }).orElse(false)));
  }

  /** An address that is no account asked to get no more letters from us: Brevo's blocklist. */
  public void suppress(String address) {
    switches.block(address.strip().toLowerCase(java.util.Locale.ROOT));
  }
}
