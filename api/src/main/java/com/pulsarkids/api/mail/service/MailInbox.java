package com.pulsarkids.api.mail.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.pulsarkids.api.core.Emails;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Mail;
import com.pulsarkids.api.data.entity.Parent;
import com.pulsarkids.api.data.repo.ParentRepository;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.data.MailEntry;
import com.pulsarkids.api.mail.data.MailEntryRepository;
import com.pulsarkids.api.mail.model.MailDirection;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailStatus;
import com.pulsarkids.api.service.SchemaService;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Letters received (Resend Inbound): ImprovMX forwards `hello@pulsarkids.com` to the owner's Gmail and a copy to the
 * Resend receiving address; Resend tells us (`email.received`, only the letter's id and metadata) and we read the
 * letter itself (`Mail.received`) into the journal. The same letter told twice is kept once. Also the conversations
 * the admin's «Пошта» shows.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MailInbox {
  private static final String TYPE = "type";
  private static final String RECEIVED = "email.received";
  private static final String BOUNCED = "email.bounced";
  private static final String DATA = "data";
  private static final String EMAIL_ID = "email_id";
  private static final String FROM = "from";
  private static final String TO = "to";
  private static final String SUBJECT = "subject";
  private static final String TEXT = "text";
  private static final String HTML = "html";
  private static final String HEADERS = "headers";
  private static final String ATTACHMENTS = "attachments";
  private static final String FILENAME = "filename";
  private static final String CONTENT_TYPE = "content_type";
  private static final String SIZE = "size";
  private static final String REPLY_PREFIX = "Re: ";

  private final MailEntryRepository journal;
  private final ParentRepository parents;
  private final MailSender sender;
  private final SchemaService schema;
  private final TransactionTemplate tx;

  /** One event of Resend's webhook; answers whether a new letter was kept. Other events are left alone. */
  public boolean take(JsonNode event) {
    String type = Json.text(Json.at(event, TYPE));
    boolean bounced = BOUNCED.equals(type);
    if (!bounced && !RECEIVED.equals(type)) return false;
    String id = Json.text(Json.at(Json.at(event, DATA), EMAIL_ID));
    if (id == null || id.isBlank()) return false;
    schema.ensure();
    if (bounced) {
      tx.executeWithoutResult((status) -> journal.gaveBack(id, BOUNCED));
      return false;
    }
    if (Boolean.TRUE.equals(tx.execute((status) -> journal.existsByResendIdAndDirection(id, MailDirection.IN.wire())))) return false;
    JsonNode letter = Mail.received(id);
    String fromHeader = Json.text(Json.at(Json.at(letter, HEADERS), FROM));
    String from = Mail.addressOf(fromHeader != null ? fromHeader : Json.text(Json.at(letter, FROM)));
    JsonNode to = Json.at(letter, TO);
    String ours = Mail.addressOf(to.isArray() && !to.isEmpty() ? to.get(0).asText() : Json.text(to));
    ArrayNode files = Json.array();
    for (JsonNode file : Json.at(letter, ATTACHMENTS)) {
      files.addObject().put(FILENAME, Json.text(file.get(FILENAME))).put(MailFields.CONTENT_TYPE, Json.text(file.get(CONTENT_TYPE))).put(SIZE, file.path(SIZE).asLong());
    }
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
        entry.setBodyText(Json.text(Json.at(letter, TEXT)));
        entry.setBodyHtml(Json.text(Json.at(letter, HTML)));
        entry.setAttachments(files.isEmpty() ? null : files);
        entry.setResendId(id);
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

  /** The owner answers from «Пошта»: a plain letter from `hello@` to the address, recorded in its conversation. */
  public void answer(String address, String subject, String text) {
    String to = Mail.addressOf(address);
    if (to == null || text == null || text.isBlank()) throw new IllegalArgumentException("no_answer");
    String title = subject == null || subject.isBlank() ? "Pulsar Kids" : subject.startsWith(REPLY_PREFIX) ? subject : REPLY_PREFIX + subject;
    sender.send(MailSender.Outgoing.toFamily(MailKind.ANSWER, to, title, text));
    markRead(to);
  }

  static Instant asInstant(Object value) {
    if (value instanceof Instant instant) return instant;
    if (value instanceof java.sql.Timestamp ts) return ts.toInstant();
    if (value instanceof java.time.OffsetDateTime odt) return odt.toInstant();
    return null;
  }
}
