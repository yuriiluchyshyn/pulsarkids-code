package com.pulsarkids.api.mail.service;

import com.fasterxml.jackson.databind.node.ArrayNode;
import com.pulsarkids.api.core.account.Emails;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.brevo.Mail;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.mail.data.MailEntry;
import com.pulsarkids.api.mail.data.MailEntryRepository;
import com.pulsarkids.api.mail.model.MailDirection;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.model.MailStatus;
import com.pulsarkids.api.service.schema.SchemaService;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The one door every letter of ours leaves by: hands it to Brevo (`core/brevo/Mail`) and writes it into the journal
 * (`wk_mail_log`) — sent or not, with its text — so the owner sees every conversation in the admin's «Пошта».
 * Letters to families go from `Mail.familyFrom()` (`hello@`), the forwards to the owner from `Mail.ownerFrom()`.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MailSender {
  private static final int MAX_TEXT = 100_000;
  private static final String FILENAME = "filename";

  private final MailEntryRepository journal;
  private final ParentRepository parents;
  private final SchemaService schema;
  private final TransactionTemplate tx;

  /**
   * A letter to send. `about` — the other side of the conversation it belongs to (the recipient, or for a forward to
   * the owner the person who wrote), null — the recipient.
   */
  public record Outgoing(MailKind kind, String from, String to, String about, String subject, String text, String html, String replyTo,
      List<Mail.Attachment> attachments, Map<String, String> headers) {
    public static Outgoing toFamily(MailKind kind, String to, String subject, String text) {
      return new Outgoing(kind, Mail.familyFrom(), to, null, subject, text, null, null, List.of(), Map.of());
    }
  }

  /**
   * Sends a letter made of a template kept in Brevo (`Mail.sendTemplate`) and records it like any other: `subject`
   * and `text` are what the journal shows of it (Brevo renders the real one from the template and `variables`).
   */
  public String sendTemplate(MailKind kind, String to, String template, Map<String, String> variables, String subject, String text) {
    return sendTemplate(kind, to, template, variables, subject, text, Map.of(), null);
  }

  /** The same with headers of its own (`List-Unsubscribe`), its own subject, and — `at` — sent by Brevo at that moment, not now. */
  public String sendTemplate(MailKind kind, String to, String template, Map<String, String> variables, String subject, String text, Map<String, String> headers, java.time.Instant at) {
    Outgoing letter = new Outgoing(kind, Mail.familyFrom(), to, null, subject, text, null, null, List.of(), headers);
    String id = null;
    String error = null;
    try {
      id = Mail.sendTemplate(letter.from(), to, template, variables, headers, subject, at);
      return id;
    } catch (RuntimeException err) {
      error = err.getMessage();
      throw err;
    } finally {
      record(letter, id, error);
    }
  }

  /**
   * Sends a letter whose subject is the template's own (Brevo chooses it by `LANG`); `journal` is what the journal shows
   * as its subject.
   */
  public String sendWithOwnSubject(MailKind kind, String to, String template, Map<String, String> variables, String journal, Map<String, String> headers) {
    Outgoing letter = new Outgoing(kind, Mail.familyFrom(), to, null, journal, journal, null, null, List.of(), headers);
    String id = null;
    String error = null;
    try {
      id = Mail.sendTemplate(letter.from(), to, template, variables, headers, null, null);
      return id;
    } catch (RuntimeException err) {
      error = err.getMessage();
      throw err;
    } finally {
      record(letter, id, error);
    }
  }

  /**
   * Sends `letter` made of a template kept in Brevo — its sender, Reply-To and files as they are, the template's look
   * with `variables` (its own `LANG` among them) — and records it like any other: `text` is what the journal shows.
   */
  public String sendTemplate(Outgoing letter, MailTemplate template, Map<String, String> variables) {
    String id = null;
    String error = null;
    try {
      id = Mail.sendTemplate(letter.from(), letter.to(), template.getBrevoName(), variables, letter.headers() == null ? Map.of() : letter.headers(),
          letter.subject(), null, letter.replyTo(), letter.attachments() == null ? List.of() : letter.attachments());
      return id;
    } catch (RuntimeException err) {
      error = err.getMessage();
      throw err;
    } finally {
      record(letter, id, error);
    }
  }

  /** Sends and records; answers Brevo's id. A refusal is recorded too, then thrown on. */
  public String send(Outgoing letter) {
    String id = null;
    String error = null;
    try {
      id = Mail.send(letter.from(), letter.to(), letter.subject(), letter.text(), letter.html(), letter.replyTo(),
          letter.attachments() == null ? List.of() : letter.attachments(), letter.headers() == null ? Map.of() : letter.headers());
      return id;
    } catch (RuntimeException err) {
      error = err.getMessage();
      throw err;
    } finally {
      record(letter, id, error);
    }
  }

  /**
   * Writes into the journal a letter that was not handed over by this door: one Brevo sent by itself (`id` — Brevo's id of it), or
   * one not sent at all (`SKIPPED`, `error` — why), so the admin's «Листи» shows every letter of an account.
   */
  public void note(MailKind kind, String to, String subject, String text, String id, MailStatus status, String error) {
    record(Outgoing.toFamily(kind, to, subject, text), id, status, error);
  }

  private void record(Outgoing letter, String resendId, String error) {
    record(letter, resendId, error == null ? MailStatus.SENT : MailStatus.FAILED, error);
  }

  private void record(Outgoing letter, String resendId, MailStatus outcome, String error) {
    try {
      schema.ensure();
      String about = Mail.addressOf(letter.about() == null ? letter.to() : letter.about());
      if (about == null) about = letter.to() == null ? "" : letter.to().toLowerCase(Locale.ROOT);
      String other = about;
      tx.executeWithoutResult((status) -> {
        MailEntry entry = new MailEntry();
        entry.setDirection(MailDirection.OUT.wire());
        entry.setKind(letter.kind().wire());
        entry.setAddress(other);
        entry.setOurs(Mail.addressOf(letter.from()));
        entry.setParentId(parents.findByMailbox(Emails.key(other), other).map(Parent::getId).orElse(null));
        entry.setSubject(letter.subject() == null ? "" : letter.subject());
        String text = letter.text();
        entry.setBodyText(text != null && text.length() > MAX_TEXT ? text.substring(0, MAX_TEXT) : text);
        entry.setBodyHtml(letter.html());
        if (letter.attachments() != null && !letter.attachments().isEmpty()) {
          ArrayNode names = Json.array();
          for (Mail.Attachment file : letter.attachments()) names.addObject().put(FILENAME, file.filename());
          entry.setAttachments(names);
        }
        entry.setResendId(resendId);
        entry.setStatus(outcome.wire());
        entry.setError(error);
        journal.save(entry);
      });
    } catch (RuntimeException err) {
      // The journal is a record, never a reason for a letter not to count as sent.
      log.error("[mail] letter to {} not recorded: {}", letter.to(), err.getMessage());
    }
  }
}
