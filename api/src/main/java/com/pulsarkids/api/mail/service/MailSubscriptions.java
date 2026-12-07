package com.pulsarkids.api.mail.service;

import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Mail;
import com.pulsarkids.api.data.entity.Parent;
import com.pulsarkids.api.data.repo.ParentRepository;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.service.SchemaService;
import com.pulsarkids.api.model.ConsentBasis;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/** A parent's mail switches — the cabinet's «Розсилка» — and the time zone the digest is timed by. */
@Service
@RequiredArgsConstructor
public class MailSubscriptions {
  private static final char AT = '@';
  private static final String HIDDEN = "•••";

  private final ParentRepository parents;
  private final com.pulsarkids.api.mail.data.MailEntryRepository journal;
  private final SchemaService schema;
  private final TransactionTemplate tx;
  private final com.pulsarkids.api.mail.data.MailSuppressedRepository suppressed;

  /** `m•••@gmail.com` — what a page opened by a letter's link shows of the address (the link may have been forwarded). */
  static String masked(String email) {
    if (email == null) return null;
    int at = email.indexOf(AT);
    return at <= 0 ? HIDDEN : email.charAt(0) + HIDDEN + email.substring(at);
  }

  private static Map<String, Object> view(Parent parent, boolean byLink) {
    return Json.map(
        MailFields.EMAIL, byLink ? masked(parent.getEmail()) : parent.getEmail(),
        MailFields.DIGEST, parent.isDigestEmails(),
        MailFields.MARKETING, parent.isMarketingEmails(),
        MailFields.OFFERS, parent.isOfferEmails(),
        MailFields.LOCKED_GAMES, parent.isBlurredGameEmails(),
        MailFields.TIME_ZONE, parent.getTimeZone(),
        MailFields.ASK_OFFERS, parent.isOfferEmails() && parent.getOfferConsentAt() == null && !EngagementService.accountOf(parent).existing(),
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
      if (digest != null) p.setDigestEmails(digest);
      if (Boolean.FALSE.equals(digest)) recall(p.getId());
      if (marketing != null) p.setMarketingEmails(marketing);
      if (offers != null) {
        p.setOfferEmails(offers);
        // An answer of the parents' own, in the cabinet or by a letter's link: «yes» is their consent, «no» takes it back.
        boolean fresh = offers && p.getOfferConsentAt() == null;
        p.setOfferConsentAt(offers ? (fresh ? Instant.now() : p.getOfferConsentAt()) : null);
        p.setOfferConsentBasis(offers ? (fresh ? ConsentBasis.ANSWER.wire() : p.getOfferConsentBasis()) : null);
      }
      if (lockedGames != null) p.setBlurredGameEmails(lockedGames);
      if (timeZone != null && Digest.knownZone(timeZone)) p.setTimeZone(timeZone.strip());
      parents.save(p);
      return view(p, byLink);
    }).orElse(null));
  }

  /** A digest Resend was given and has not sent yet is taken back. */
  private void recall(int parentId) {
    Instant since = Instant.now().minus(Duration.ofHours(2));
    journal.handedOver(parentId, MailKind.DIGEST.wire(), since).forEach(Mail::cancel);
  }

  /** The one-click unsubscribe of a letter: that kind of letter off (every kind, for a kind not named). */
  public boolean unsubscribe(long parentId, MailKind kind) {
    schema.ensure();
    return Boolean.TRUE.equals(tx.execute((status) -> parents.findById((int) parentId).map((p) -> {
      if (kind == null || kind == MailKind.DIGEST) {
        p.setDigestEmails(false);
        recall(p.getId());
      }
      if (kind == null || kind == MailKind.MARKETING) p.setMarketingEmails(false);
      if (kind == null || kind == MailKind.OFFERS) {
        p.setOfferEmails(false);
        p.setOfferConsentAt(null);
        p.setOfferConsentBasis(null);
      }
      if (kind == null || kind == MailKind.LOCKED_GAMES) p.setBlurredGameEmails(false);
      parents.save(p);
      return true;
    }).orElse(false)));
  }

  /** An address that is no account asked to get no more letters from us. */
  public void suppress(String address) {
    schema.ensure();
    String clean = address.strip().toLowerCase(java.util.Locale.ROOT);
    tx.executeWithoutResult((status) -> {
      if (!suppressed.existsById(clean)) suppressed.save(new com.pulsarkids.api.mail.data.MailSuppressed(clean));
    });
  }
}
