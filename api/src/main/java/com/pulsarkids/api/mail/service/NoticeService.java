package com.pulsarkids.api.mail.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.env.Portals;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.data.MailLetter;
import com.pulsarkids.api.mail.data.MailLetterRepository;
import com.pulsarkids.api.mail.data.NoticeRecipient;
import com.pulsarkids.api.mail.data.NoticeRecipientRepository;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.model.MailStatus;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.mail.model.NoticeKind;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.marketing.MarketingService;
import com.pulsarkids.api.service.i18n.Messages;
import com.pulsarkids.api.service.schema.SchemaService;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Changes of the terms, the prices and the privacy policy told to the families (docs/specs/features/legal-notices.feature):
 * a letter to each and a bar in the cabinet until it is read. The notices themselves are the row `notices` of
 * `wk_settings`; who was told and who read it — `wk_notice_recipients`, the proof.
 */
@Service
@RequiredArgsConstructor
public class NoticeService {
  public static final String SETTING = "notices";
  private static final ZoneId ZONE = ZoneId.of("Europe/Warsaw");
  private static final String DAY = "d MMMM yyyy";
  private static final String EFFECTIVE = "effective";
  /** What a variable of a Brevo template holds. */
  private static final int MAX_TEXT = 2000;

  private final ParentRepository parents;
  private final NoticeRecipientRepository recipients;
  private final MailLetterRepository letters;
  private final MailOutbox outbox;
  private final EngagementPerks perks;
  private final MarketingService settings;
  private final Messages messages;
  private final SchemaService schema;
  private final TransactionTemplate tx;

  /** `plan` — whose price changes (only for `PRICE`); `sentAt` null — a draft. */
  public record Notice(String id, NoticeKind kind, PlanTier plan, LocalDate effective, Map<Lang, String> text, Instant createdAt, Instant sentAt) {}

  static String day(Instant at, Lang lang) {
    return day(at.atZone(ZONE).toLocalDate(), lang);
  }

  private static String day(LocalDate at, Lang lang) {
    return DateTimeFormatter.ofPattern(DAY, lang.locale()).format(at);
  }

  private List<Notice> all() {
    schema.ensure();
    List<Notice> out = new ArrayList<>();
    JsonNode kept = settings.setting(SETTING);
    if (kept == null) return out;
    for (JsonNode n : kept) {
      Map<Lang, String> text = new EnumMap<>(Lang.class);
      for (Lang lang : Lang.values()) text.put(lang, Json.at(Json.at(n, MailFields.TEXT), lang.wire()).asText(""));
      String sent = Json.text(Json.at(n, MailFields.SENT_AT));
      out.add(new Notice(n.path(MailFields.ID).asText(), Wire.of(NoticeKind.class, Json.at(n, MailFields.KIND)), Wire.of(PlanTier.class, Json.at(n, MailFields.PLAN)),
          LocalDate.parse(n.path(EFFECTIVE).asText()), text, Instant.parse(n.path(MailFields.CREATED_AT).asText()), sent == null ? null : Instant.parse(sent)));
    }
    return out;
  }

  private void keep(List<Notice> notices) {
    ArrayNode value = Json.array();
    for (Notice n : notices) {
      ObjectNode one = value.addObject().put(MailFields.ID, n.id()).put(MailFields.KIND, n.kind().wire()).put(EFFECTIVE, n.effective().toString())
          .put(MailFields.CREATED_AT, n.createdAt().toString());
      if (n.plan() != null) one.put(MailFields.PLAN, n.plan().wire());
      if (n.sentAt() != null) one.put(MailFields.SENT_AT, n.sentAt().toString());
      ObjectNode text = one.putObject(MailFields.TEXT);
      n.text().forEach((lang, words) -> text.put(lang.wire(), words));
    }
    settings.setSetting(SETTING, value);
  }

  private Notice of(String id) {
    return all().stream().filter((n) -> n.id().equals(id)).findFirst().orElseThrow(() -> new HttpError(ApiError.NOT_FOUND));
  }

  private static void requireInTime(NoticeKind kind, LocalDate effective, Instant now) {
    if (effective.isBefore(now.atZone(ZONE).toLocalDate().plusDays(kind.getDaysAhead()))) throw new HttpError(ApiError.NOTICE_TOO_LATE);
  }

  /** A draft: nothing goes yet. Refuses 400 `notice_too_late`, 400 `invalid_request` (a language without words, a price of no paid plan). */
  public synchronized Map<String, Object> create(NoticeKind kind, PlanTier plan, LocalDate effective, Map<Lang, String> text, Instant now) {
    if (kind == null || effective == null) throw new HttpError(ApiError.INVALID_REQUEST);
    if (kind == NoticeKind.PRICE ? plan != PlanTier.BASIC && plan != PlanTier.FAMILY : plan != null) throw new HttpError(ApiError.INVALID_REQUEST);
    for (Lang lang : Lang.values()) {
      String words = text.getOrDefault(lang, "");
      if (words.isBlank() || MailHtml.escape(words).length() > MAX_TEXT) throw new HttpError(ApiError.INVALID_REQUEST);
    }
    requireInTime(kind, effective, now);
    Notice made = new Notice(UUID.randomUUID().toString(), kind, plan, effective, text, now, null);
    List<Notice> notices = new ArrayList<>(all());
    notices.add(made);
    keep(notices);
    return view(made);
  }

  /** A draft is dropped; a notice that went stays as the proof. */
  public synchronized void drop(String id) {
    if (of(id).sentAt() != null) throw new HttpError(ApiError.INVALID_REQUEST);
    keep(all().stream().filter((n) -> !n.id().equals(id)).toList());
  }

  private List<Parent> audience(Notice notice) {
    List<Parent> open = tx.execute((status) -> parents.findAll()).stream().filter((p) -> !p.isDisabled() && p.isConfirmed()).toList();
    if (notice.kind() != NoticeKind.PRICE) return open;
    Map<Integer, PlanTier> tiers = perks.tiers();
    return open.stream().filter((p) -> tiers.get(p.getId()) == notice.plan()).toList();
  }

  /** The letters go into the outbox, once. Refuses 400 `notice_too_late`, 409 `notice_nobody` (none to tell, or Stripe out of reach for a price). */
  public synchronized Map<String, Object> send(String id, Instant now) {
    Notice notice = of(id);
    if (notice.sentAt() != null) throw new HttpError(ApiError.INVALID_REQUEST);
    requireInTime(notice.kind(), notice.effective(), now);
    List<Parent> audience = audience(notice);
    if (audience.isEmpty()) throw new HttpError(ApiError.NOTICE_NOBODY);
    Notice sent = new Notice(notice.id(), notice.kind(), notice.plan(), notice.effective(), notice.text(), notice.createdAt(), now);
    // All or nothing: the letters, who was told, and that the notice went.
    tx.executeWithoutResult((status) -> {
      for (Parent parent : audience) {
        MailLetter letter = outbox.queue(letterOf(notice, parent));
        recipients.save(new NoticeRecipient(id, parent.getId(), letter.getId()));
      }
      keep(all().stream().map((n) -> n.id().equals(id) ? sent : n).toList());
    });
    return view(sent);
  }

  private String subject(Notice notice, Lang lang) {
    return messages.text(notice.kind().getSubject().getKey(), lang, day(notice.effective(), lang));
  }

  private static String page(Notice notice, Lang lang) {
    String parents = Portals.parents();
    String site = parents.endsWith(Portals.PARENTS_PATH) ? parents.substring(0, parents.length() - Portals.PARENTS_PATH.length()) : parents;
    return site + "/" + lang.wire() + "/" + notice.kind().getDoc() + "/";
  }

  private String from(Notice notice, Lang lang) {
    return messages.text(MailText.NOTICE_FROM.getKey(), lang, day(notice.effective(), lang));
  }

  private String right(Notice notice, Lang lang) {
    return messages.text(notice.kind().getRight().getKey(), lang);
  }

  /** The letter as the journal and the owner's preview show it. */
  private String words(Notice notice, Lang lang) {
    return String.join("\n\n", subject(notice, lang), notice.text().get(lang), from(notice, lang), right(notice, lang), page(notice, lang));
  }

  private MailOutbox.Letter letterOf(Notice notice, Parent parent) {
    Lang lang = Digest.langOf(parent.getLang(), parent.getCountry());
    String subject = subject(notice, lang);
    return MailOutbox.Letter.ofTemplate(MailKind.NOTICE, parent.getId(), parent.getEmail(), lang, subject, words(notice, lang), MailTemplate.NOTICE, Map.of(
        "TITLE", MailHtml.escape(subject), "TEXT", MailHtml.escape(notice.text().get(lang)), "FROM", MailHtml.escape(from(notice, lang)),
        "RIGHT", MailHtml.escape(right(notice, lang)), "PAGE_URL", page(notice, lang), MailTemplate.MANAGE_URL, MailLinks.manage(parent.getId())));
  }

  // ---------------------------------------------------------------------------

  private Map<String, Object> view(Notice notice) {
    Map<String, Object> text = new LinkedHashMap<>();
    Map<String, Object> preview = new LinkedHashMap<>();
    for (Lang lang : Lang.values()) {
      text.put(lang.wire(), notice.text().get(lang));
      preview.put(lang.wire(), words(notice, lang));
    }
    List<NoticeRecipient> told = notice.sentAt() == null ? List.of() : tx.execute((status) -> recipients.ofNotice(notice.id()));
    Map<Long, MailLetter> sent = lettersOf(told);
    return Json.map(MailFields.ID, notice.id(), MailFields.KIND, notice.kind().wire(), MailFields.PLAN, notice.plan() == null ? null : notice.plan().wire(),
        EFFECTIVE, notice.effective().toString(), MailFields.TEXT, text, MailFields.PREVIEW, preview,
        MailFields.CREATED_AT, Json.iso(notice.createdAt()), MailFields.SENT_AT, Json.iso(notice.sentAt()),
        MailFields.TOTAL, notice.sentAt() == null ? audience(notice).size() : told.size(),
        MailFields.OUT, count(told, sent, MailStatus.SENT), MailFields.FAILED, count(told, sent, MailStatus.FAILED),
        MailFields.READ, told.stream().filter((r) -> r.getReadAt() != null).count());
  }

  private static long count(List<NoticeRecipient> told, Map<Long, MailLetter> letters, MailStatus status) {
    return told.stream().map((r) -> letters.get(r.getLetterId())).filter((l) -> l != null && status.wire().equals(l.getStatus())).count();
  }

  private Map<Long, MailLetter> lettersOf(List<NoticeRecipient> told) {
    Map<Long, MailLetter> out = new HashMap<>();
    if (told.isEmpty()) return out;
    for (MailLetter l : tx.execute((status) -> letters.findAllById(told.stream().map(NoticeRecipient::getLetterId).toList()))) out.put(l.getId(), l);
    return out;
  }

  public List<Map<String, Object>> list() {
    List<Map<String, Object>> out = new ArrayList<>();
    for (Notice n : all()) out.add(0, view(n));
    return out;
  }

  /** Who was told: the letter, and whether it was read in the cabinet. */
  public List<Map<String, Object>> told(String id) {
    of(id);
    List<NoticeRecipient> rows = tx.execute((status) -> recipients.ofNotice(id));
    Map<Long, MailLetter> sent = lettersOf(rows);
    return rows.stream().map((r) -> {
      MailLetter letter = sent.get(r.getLetterId());
      return Json.map(MailFields.PARENT_ID, r.getId().parentId(), MailFields.LETTER, r.getLetterId(), MailFields.ADDRESS, letter == null ? null : letter.getToEmail(),
          MailFields.STATUS, letter == null ? null : letter.getStatus(), MailFields.ERROR, letter == null ? null : letter.getLastError(),
          MailFields.SENT_AT, letter == null ? null : Json.iso(letter.getSentAt()), MailFields.READ_AT, Json.iso(r.getReadAt()));
    }).toList();
  }

  /** What the cabinet's bar says: the notices this family was told of and has not read. */
  public List<Map<String, Object>> unread(int parentId, Lang lang) {
    schema.ensure();
    List<String> ids = tx.execute((status) -> recipients.unreadOf(parentId)).stream().map((r) -> r.getId().noticeId()).toList();
    if (ids.isEmpty()) return List.of();
    return all().stream().filter((n) -> ids.contains(n.id())).map((n) -> Json.map(MailFields.ID, n.id(), MailFields.SUBJECT, subject(n, lang),
        MailFields.TEXT, n.text().get(lang), MailFields.RIGHT, right(n, lang), MailFields.URL, page(n, lang))).toList();
  }

  public void read(int parentId, String id, Instant now) {
    schema.ensure();
    tx.executeWithoutResult((status) -> recipients.findById(new NoticeRecipient.Key(id, parentId)).filter((r) -> r.getReadAt() == null).ifPresent((r) -> {
      r.setReadAt(now);
      recipients.save(r);
    }));
  }
}
