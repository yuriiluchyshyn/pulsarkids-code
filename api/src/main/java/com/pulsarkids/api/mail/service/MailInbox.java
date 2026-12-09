package com.pulsarkids.api.mail.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.pulsarkids.api.core.account.Emails;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.brevo.Mail;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.data.MailEntry;
import com.pulsarkids.api.mail.data.MailEntryRepository;
import com.pulsarkids.api.mail.model.MailDirection;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailStatus;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.service.schema.SchemaService;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Letters received (Brevo Inbound): ImprovMX forwards `hello@pulsarkids.com` to the owner's Gmail and a copy to
 * `hello@in.pulsarkids.com`, whose MX is Brevo's; Brevo parses it and posts it whole to our webhook
 * (`MailInboundController`), and we keep it in the journal. The same letter told twice is kept once. Also the
 * conversations the admin's «Пошта» shows.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MailInbox {
  /** Brevo Inbound's payload: `items`, each one letter. */
  private static final String ITEMS = "items";
  private static final String MESSAGE_ID = "MessageId";
  private static final String UUID = "Uuid";
  private static final String FROM = "From";
  private static final String TO = "To";
  private static final String RECIPIENTS = "Recipients";
  private static final String ADDRESS = "Address";
  private static final String NAME = "Name";
  private static final String SUBJECT = "Subject";
  private static final String TEXT = "RawTextBody";
  private static final String MARKDOWN = "ExtractedMarkdownMessage";
  private static final String HTML = "RawHtmlBody";
  private static final String ATTACHMENTS = "Attachments";
  private static final String CONTENT_TYPE = "ContentType";
  private static final String LENGTH = "ContentLength";
  private static final String FILENAME = "filename";
  private static final String SIZE = "size";
  private static final String REPLY_PREFIX = "Re: ";

  private final MailEntryRepository journal;
  private final ParentRepository parents;
  private final MailSender sender;
  private final SchemaService schema;
  private final TransactionTemplate tx;

  /** A letter of an automation comes back within this time of being handed over, or it is no longer ours to find. */
  private static final java.time.Duration HANDED_RECENTLY = java.time.Duration.ofDays(3);

  /**
   * A letter Brevo could not deliver (`hard_bounce`, `blocked`, `invalid_email`…): its journal row says «not sent» and
   * why. A letter of Brevo's automations has no id of Brevo in the journal (`BrevoLetters`): the last one handed over
   * to that address in the last days is it.
   */
  public boolean gaveBack(String messageId, String email, String why) {
    schema.ensure();
    if (messageId != null && !messageId.isBlank()) {
      Integer changed = tx.execute((status) -> journal.gaveBack(messageId, why));
      if (changed != null && changed > 0) return true;
    }
    String address = Mail.addressOf(email);
    if (address == null) return false;
    java.time.Instant since = java.time.Instant.now().minus(HANDED_RECENTLY);
    return Boolean.TRUE.equals(tx.execute((status) -> {
      List<MailEntry> all = journal.findByAddressOrderByCreatedAtAsc(address);
      for (int i = all.size() - 1; i >= 0; i--) {
        MailEntry entry = all.get(i);
        if (entry.getCreatedAt().isBefore(since)) break;
        if (!MailDirection.OUT.wire().equals(entry.getDirection()) || entry.getResendId() != null || !MailStatus.SENT.wire().equals(entry.getStatus())) continue;
        entry.setStatus(MailStatus.FAILED.wire());
        entry.setError(why);
        journal.save(entry);
        return true;
      }
      return false;
    }));
  }

  /** One call of Brevo Inbound's webhook; answers whether a new letter was kept. */
  public boolean take(JsonNode payload) {
    boolean kept = false;
    for (JsonNode letter : Json.at(payload, ITEMS)) kept |= keep(letter);
    return kept;
  }

  private boolean keep(JsonNode letter) {
    String id = Json.text(Json.at(letter, MESSAGE_ID));
    if (id == null || id.isBlank()) id = Json.text(Json.at(letter, UUID).path(0));
    if (id == null || id.isBlank()) return false;
    String key = id;
    schema.ensure();
    if (Boolean.TRUE.equals(tx.execute((status) -> journal.existsByResendIdAndDirection(key, MailDirection.IN.wire())))) return false;
    String from = Mail.addressOf(Json.text(Json.at(Json.at(letter, FROM), ADDRESS)));
    JsonNode to = Json.at(letter, RECIPIENTS).isArray() && !Json.at(letter, RECIPIENTS).isEmpty() ? Json.at(letter, RECIPIENTS).get(0) : Json.at(letter, TO).path(0);
    String ours = Mail.addressOf(to.isTextual() ? to.asText() : Json.text(to.get(ADDRESS)));
    ArrayNode files = Json.array();
    for (JsonNode file : Json.at(letter, ATTACHMENTS)) {
      files.addObject().put(FILENAME, Json.text(file.get(NAME))).put(MailFields.CONTENT_TYPE, Json.text(file.get(CONTENT_TYPE))).put(SIZE, file.path(LENGTH).asLong());
    }
    String text = Json.text(Json.at(letter, TEXT));
    if (text == null || text.isBlank()) text = Json.text(Json.at(letter, MARKDOWN));
    String body = text;
    String address = from == null ? "" : from;
    try {
      tx.executeWithoutResult((status) -> {
        MailEntry entry = new MailEntry();
        entry.setDirection(MailDirection.IN.wire());
        entry.setKind(MailKind.INBOUND.wire());
        entry.setAddress(address);
        entry.setOurs(ours);
        entry.setParentId(parents.findByMailbox(Emails.key(address), address).map(Parent::getId).orElse(null));
        String subject = Json.text(Json.at(letter, SUBJECT));
        entry.setSubject(subject == null ? "" : subject);
        entry.setBodyText(body);
        entry.setBodyHtml(Json.text(Json.at(letter, HTML)));
        entry.setAttachments(files.isEmpty() ? null : files);
        entry.setResendId(key);
        entry.setStatus(MailStatus.RECEIVED.wire());
        journal.save(entry);
      });
    } catch (org.springframework.dao.DataIntegrityViolationException err) {
      return false; // told twice at once: the other request kept it
    }
    log.info("[mail] letter received from {}", address);
    return true;
  }

  /** The conversations, newest first, and how many received letters are unread. */
  public Map<String, Object> threads() {
    schema.ensure();
    return tx.execute((status) -> {
      List<Map<String, Object>> rows = journal.threads().stream().map((r) -> Json.map(
          MailFields.ADDRESS, r[0],
          MailFields.PARENT_ID, r[1] == null ? null : ((Number) r[1]).intValue(),
          MailFields.SUBJECT, r[2],
          MailFields.LAST_AT, Json.iso(asInstant(r[3])),
          MailFields.OUT, ((Number) r[4]).intValue(),
          MailFields.IN, ((Number) r[5]).intValue(),
          MailFields.UNREAD, ((Number) r[6]).intValue(),
          MailFields.LAST_DIRECTION, r[7])).toList();
      return Json.map(MailFields.THREADS, rows, MailFields.UNREAD, journal.unread());
    });
  }

  /** Every letter of one conversation, oldest first, with their texts. */
  public List<Map<String, Object>> conversation(String address) {
    schema.ensure();
    String clean = address == null ? "" : address.strip().toLowerCase(java.util.Locale.ROOT);
    return tx.execute((status) -> journal.findByAddressOrderByCreatedAtAsc(clean).stream().map((m) -> Json.map(
        MailFields.ID, m.getId(),
        MailFields.DIRECTION, m.getDirection(),
        MailFields.KIND, m.getKind(),
        MailFields.OURS, m.getOurs(),
        MailFields.SUBJECT, m.getSubject(),
        MailFields.TEXT, m.getBodyText(),
        MailFields.HTML, m.getBodyHtml(),
        MailFields.ATTACHMENTS, m.getAttachments(),
        MailFields.STATUS, m.getStatus(),
        MailFields.ERROR, m.getError(),
        MailFields.READ_AT, Json.iso(m.getReadAt()),
        MailFields.CREATED_AT, Json.iso(m.getCreatedAt()))).toList());
  }

  public void markRead(String address) {
    schema.ensure();
    String clean = address == null ? "" : address.strip().toLowerCase(java.util.Locale.ROOT);
    tx.executeWithoutResult((status) -> journal.markRead(clean));
  }

  /**
   * The owner answers from «Пошта»: their words in the look of our letters (Brevo's template `answer`), from `hello@`
   * to the address, in the family's language when the address is a family's; recorded in its conversation.
   */
  public void answer(String address, String subject, String text) {
    String to = Mail.addressOf(address);
    if (to == null || text == null || text.isBlank()) throw new IllegalArgumentException("no_answer");
    String title = subject == null || subject.isBlank() ? "Pulsar Kids" : subject.startsWith(REPLY_PREFIX) ? subject : REPLY_PREFIX + subject;
    Lang lang = tx.execute((status) -> parents.findByMailbox(Emails.key(to), to).map((p) -> Digest.langOf(p.getLang(), p.getCountry())).orElse(Lang.DEFAULT));
    sender.sendTemplate(MailSender.Outgoing.toFamily(MailKind.ANSWER, to, title, text), MailTemplate.ANSWER,
        Map.of("TEXT", MailHtml.escape(text), MailTemplate.LANG, lang.wire()));
    markRead(to);
  }

  static Instant asInstant(Object value) {
    if (value instanceof Instant instant) return instant;
    if (value instanceof java.sql.Timestamp ts) return ts.toInstant();
    if (value instanceof java.time.OffsetDateTime odt) return odt.toInstant();
    return null;
  }
}
