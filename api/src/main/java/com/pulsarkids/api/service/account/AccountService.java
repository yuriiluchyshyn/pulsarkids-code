package com.pulsarkids.api.service.account;

import com.pulsarkids.api.model.account.AccountFields;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.account.Emails;
import com.pulsarkids.api.core.account.Source;
import com.pulsarkids.api.core.child.Activity;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.billing.ConsentBasis;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Parent accounts: made, confirmed, found, their language and country, their children's names, and what the parent has
 * switched off or seen.
 */
@Service
@RequiredArgsConstructor
public class AccountService {
  private final ParentRepository parents;
  private final org.springframework.context.ApplicationEventPublisher events;
  private final ChildRepository children;

  private static final java.util.regex.Pattern COUNTRY_CODE = java.util.regex.Pattern.compile("^[a-z]{2}$");

  /** An account's address, or null for one that is not there. */
  @Transactional(readOnly = true)
  public String emailOf(int parentId) {
    return parents.findById(parentId).map(Parent::getEmail).orElse(null);
  }

  /** When an account was made, or null for one that is not there. */
  @Transactional(readOnly = true)
  public java.time.Instant createdAt(int parentId) {
    return parents.findById(parentId).map(Parent::getCreatedAt).orElse(null);
  }

  /** The account that owns this mailbox, however the address was typed (or null). */
  @Transactional(readOnly = true)
  public Parent findParentByEmail(String email) {
    return parents.findByMailbox(Emails.key(email), Emails.normalise(email)).orElse(null);
  }

  /**
   * Create the account for a mailbox. Safe against a double submit: if another
   * request created it a moment ago, that account is returned instead.
   * `source` is where the parent came from, when the browser knew (or null).
   */
  @Transactional
  public Parent createParent(String email, Source source) {
    Parent parent = insertParent(email, source);
    // Made by a sign-in: the address is proved (Auth0 lets in only a verified one).
    if (parent != null && !parent.isConfirmed()) {
      parent.setConfirmedAt(Instant.now());
      parents.save(parent);
    }
    return parent;
  }

  /**
   * A demo account (`email-demo-access.feature`): made from the address typed on the site, NOT confirmed — it plays on
   * the free plan, pays nothing and is deleted after 30 days unused, until the parents sign in through Auth0.
   */
  @Transactional
  public Parent createDemoParent(String email, Source source) {
    return insertParent(email, source);
  }

  /** The sign-up's answer about tips and offers in a request's body (`mailOffers`); null — the form had no tick. */
  public static Boolean mailOffersOf(JsonNode body) {
    JsonNode answer = Json.at(body, AccountFields.MAIL_OFFERS);
    return answer.isBoolean() ? answer.booleanValue() : null;
  }

  /**
   * What the sign-up said about letters: «don't want letters» left unticked is the consent to tips and offers, kept
   * with its moment and basis; ticked — tips, offers and news off. The report on the child is a letter of the service
   * and stays. Null — the form had no tick: the cabinet asks later.
   */
  @Transactional
  public void signupLetters(Parent parent, Boolean offers) {
    if (parent == null || offers == null) return;
    parent.setOfferConsentAt(offers ? Instant.now() : null);
    parent.setOfferConsentBasis(offers ? ConsentBasis.SIGNUP.wire() : null);
    parents.save(parent);
    events.publishEvent(new LettersAnswered(parent, offers));
  }

  /** The sign-up's answer about tips, offers and news: the mail module puts it in Brevo's lists (`MailSubscriptions`). */
  public record LettersAnswered(Parent parent, boolean offers) {}

  /** The demo account's address is proved now (Auth0): it stays with its children and play. True — it was a demo. */
  @Transactional
  public boolean confirm(Parent parent) {
    if (parent == null || parent.isConfirmed()) return false;
    parent.setConfirmedAt(Instant.now());
    parents.save(parent);
    return true;
  }

  /** Whether the account's address is proved (a demo's is not). */
  @Transactional(readOnly = true)
  public boolean isConfirmed(int parentId) {
    return parents.findById(parentId).map(Parent::isConfirmed).orElse(false);
  }

  private Parent insertParent(String email, Source source) {
    parents.insertIfAbsent(
        Emails.normalise(email),
        Emails.key(email),
        source == null ? null : source.source(),
        source == null ? null : source.medium(),
        source == null ? null : source.campaign(),
        source == null ? null : source.link());
    return parents.findByMailbox(Emails.key(email), Emails.normalise(email)).orElse(null);
  }

  /**
   * The country the parent signs up from (`GeoIp`): kept once — the first sign-in after it was unknown — and never
   * changed by later trips. A child's country is this one until the parent chooses another in the cabinet.
   */
  @Transactional
  public void rememberCountry(Parent parent, String country) {
    String code = countryCode(country == null ? null : Json.MAPPER.getNodeFactory().textNode(country));
    if (parent == null || parent.getCountry() != null || code == null) return;
    parent.setCountry(code);
    parents.save(parent);
  }

  /**
   * The language of a new account — the one the parent signed up in — so the cabinet, the digests and the letters
   * speak it from the start, on any device. Kept only while none is set: a choice made in the cabinet wins.
   */
  @Transactional
  public void rememberLang(Parent parent, com.pulsarkids.api.model.Lang lang) {
    if (parent == null || lang == null || parent.getLang() != null) return;
    parent.setLang(lang.wire());
    parents.save(parent);
  }

  /** A country code as stored: two latin letters, lower case; anything else — null. */
  public static String countryCode(com.fasterxml.jackson.databind.JsonNode node) {
    if (node == null || !node.isTextual()) return null;
    String code = node.asText().strip().toLowerCase(java.util.Locale.ROOT);
    return COUNTRY_CODE.matcher(code).matches() ? code : null;
  }

  /** Admin: remove an account with all its children and their data. False for an unknown account. */
  @Transactional
  public boolean deleteParent(int parentId) {
    if (!parents.existsById(parentId)) return false;
    // The children's tables cascade from wk_children, and wk_children from wk_parents.
    parents.deleteById(parentId);
    return true;
  }

  /** Is a child nickname free across all accounts? `exceptParentId` (may be null) is not counted. */
  @Transactional(readOnly = true)
  public boolean isNicknameAvailable(String nickname, Integer exceptParentId) {
    String nick = nickname.strip().toLowerCase();
    return exceptParentId == null ? !children.nicknameTaken(nick) : !children.nicknameTakenByOther(nick, exceptParentId);
  }

  /**
   * The children a Family that ended was set to take with it, deleted for good with everything
   * of theirs (the tables cascade): `ids` null — every child (no plan after it); else those ids (down to Basic). As the
   * privacy policy says, deleting a child removes its data at once. Returns how many went.
   */
  @Transactional
  public int deleteChildren(int parentId, Collection<String> ids) {
    int deleted = ids == null ? children.deleteAllOf(parentId) : ids.isEmpty() ? 0 : children.deleteSome(parentId, ids);
    parents.findById(parentId).ifPresent((parent) -> {
      if (parent.getActiveChildId() != null && !children.existsByIdAndParentId(parent.getActiveChildId(), parentId)) parent.setActiveChildId(null);
    });
    return deleted;
  }

  /** The cards of «Хто грає?»: who plays in this family — no play, no settings. */
  @Transactional(readOnly = true)
  public List<Map<String, Object>> players(int parentId) {
    return children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parentId).stream().map((c) -> Json.map(
        Fields.ID, c.getId(), Fields.NAME, c.getName(), AccountFields.NICKNAME, c.getNickname() == null ? "" : c.getNickname(),
        AccountFields.GENDER, c.getGender(), AccountFields.THEME_ID, c.getThemeId(), AccountFields.HAS_PIN, c.getPinHash() != null)).toList();
  }

  /** Whether this child profile belongs to this parent account. */
  @Transactional(readOnly = true)
  public boolean ownsChild(int parentId, String childId) {
    return children.existsByIdAndParentId(childId, parentId);
  }

  /** The parent signed in once more. */
  @Transactional
  public void countLogin(int parentId) {
    parents.countLogin(parentId);
  }

  /** The parent's «never show again» of the first child's wizard; kept with the account, on every device. */
  @Transactional
  public void setChildWizardOff(int parentId, boolean off) {
    parents.findById(parentId).ifPresent(parent -> parent.setChildWizardOff(off));
  }

  /** The parent's «never show again» of the window of plans that opens by itself; kept with the account, on every device. */
  @Transactional
  public void setPlanOfferOff(int parentId, boolean off) {
    parents.findById(parentId).ifPresent(parent -> parent.setPlanOfferOff(off));
  }

  /** The account was just seen — its game or cabinet loaded or saved its state (`Activity`). */
  @Transactional
  public void markSeen(int parentId) {
    Instant now = Instant.now();
    parents.markSeen(parentId, now, now.minusMillis(Activity.SEEN_EVERY_MS));
  }

  /** Refuses an account the owner switched off: 403 `account_disabled`. */
  @Transactional(readOnly = true)
  public void requireEnabled(int parentId) {
    if (parents.findById(parentId).map(Parent::isDisabled).orElse(false)) throw new HttpError(ApiError.ACCOUNT_DISABLED);
  }
}
