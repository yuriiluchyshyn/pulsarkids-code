package com.pulsarkids.api.mail.service;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.brevo.Mail;
import com.pulsarkids.api.common.env.Vars;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.data.MailLetter;
import com.pulsarkids.api.mail.data.MailLetterRepository;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.model.MailSwitch;
import com.pulsarkids.api.mail.model.MailStatus;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.schema.SchemaService;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The outbox: every letter of the mail module is first a row of `wk_mail_outbox`, written whole (subject, text,
 * HTML, its unsubscribe address), and only then handed to Brevo by `dispatch` — so a letter survives a restart, an
 * outage of Brevo is tried again later, and no request of a parent waits for the mail. A letter about an account
 * is checked against the account's switches once more right before it leaves.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MailOutbox {
  /** How many tries a letter gets before it is given up on (`failed`). */
  public static final int MAX_ATTEMPTS = 5;
  /** How many letters one pass of the dispatcher sends at most. */
  private static final int BATCH = 20;
  private static final int DEFAULT_DAILY_LIMIT = 100;
  private static final Duration RETRY_STEP = Duration.ofMinutes(5);
  private static final String ON = "on";
  private static final int MAX_ERROR = 500;
  private static final int LIST = 100;
  /** The headers of RFC 2369 / RFC 8058 that let a mail client unsubscribe in one click. */
  private static final String LIST_UNSUBSCRIBE = "List-Unsubscribe";
  private static final String LIST_UNSUBSCRIBE_POST = "List-Unsubscribe-Post";
  private static final String ONE_CLICK = "List-Unsubscribe=One-Click";

  private final MailSwitches switches;
  private final MailLetterRepository letters;
  private final ParentRepository parents;
  private final SchemaService schema;
  private final TransactionTemplate tx;
  private final MailSender sender;

  /** Whether this instance sends (`MAIL_SENDING=on`). */
  public static boolean sendingOn() {
    return ON.equalsIgnoreCase(Env.get(Vars.MAIL_SENDING, "").strip());
  }

  public static int dailyLimit() {
    try {
      return Math.max(0, Integer.parseInt(Env.get(Vars.MAIL_DAILY_LIMIT, String.valueOf(DEFAULT_DAILY_LIMIT)).strip()));
    } catch (NumberFormatException err) {
      return DEFAULT_DAILY_LIMIT;
    }
  }

  /** A letter waiting to be sent: its own HTML, or — `template` — one of Brevo's with these variables (`text` is then for the journal). */
  public record Letter(MailKind kind, Integer parentId, String to, Lang lang, String subject, String text, String html, String unsubscribeUrl,
      String template, Map<String, String> variables) {
    public static Letter ofTemplate(MailKind kind, Integer parentId, String to, Lang lang, String subject, String text, MailTemplate template, Map<String, String> variables) {
      Map<String, String> all = new LinkedHashMap<>(variables);
      all.put(MailTemplate.LANG, lang.wire());
      return new Letter(kind, parentId, to, lang, subject, text, null, null, template.getBrevoName(), all);
    }
  }

  /** Where a letter of a template keeps it in the row: `body_html` is then this JSON, for the kinds of `TEMPLATED`. */
  private static final String TEMPLATE = "template";
  private static final String VARIABLES = "variables";
  private static final java.util.Set<MailKind> TEMPLATED = java.util.EnumSet.of(MailKind.INACTIVE, MailKind.NOTICE);

  /** Puts a letter into the outbox; it leaves with the next pass of the dispatcher. */
  public MailLetter queue(Letter letter) {
    schema.ensure();
    MailLetter row = new MailLetter();
    row.setKind(letter.kind().wire());
    row.setParentId(letter.parentId());
    row.setToEmail(letter.to());
    row.setLang(letter.lang().wire());
    row.setSubject(letter.subject());
    row.setBodyText(letter.text());
    row.setBodyHtml(letter.template() == null ? letter.html() : Json.write(Json.map(TEMPLATE, letter.template(), VARIABLES, letter.variables())));
    row.setUnsubscribeUrl(letter.unsubscribeUrl());
    row.setStatus(MailStatus.PENDING.wire());
    row.setDueAt(Instant.now());
    return tx.execute((status) -> letters.save(row));
  }

  /** Whether the account still wants this kind of letter (and exists, and is not switched off). */
  private boolean stillWanted(MailLetter letter) {
    MailKind kind = Wire.of(MailKind.class, letter.getKind());
    // Invitations are no longer mailed: one still waiting does not leave.
    if (kind == MailKind.REFERRAL) return false;
    if (kind == null || kind == MailKind.PREVIEW || letter.getParentId() == null) return true;
    Parent parent = parents.findById(letter.getParentId()).orElse(null);
    if (parent == null || parent.isDisabled()) return false;
    // A demo (an address not proved) gets its one letter of the service and nothing else.
    if (!parent.isConfirmed() && kind != MailKind.DEMO) return false;
    // The kind's list in Brevo (`MailSwitches`); Brevo out of reach throws, and the letter waits.
    MailSwitch wanted = MailSwitch.of(kind);
    return wanted == null || switches.on(parent, wanted);
  }

  private static Map<String, String> headersOf(MailLetter letter) {
    return letter.getUnsubscribeUrl() == null ? Map.of() : oneClickHeaders(letter.getUnsubscribeUrl());
  }

  static Map<String, String> oneClickHeaders(String url) {
    return Map.of(LIST_UNSUBSCRIBE, "<" + url + ">", LIST_UNSUBSCRIBE_POST, ONE_CLICK);
  }

  /**
   * One pass: the letters whose time has come, up to the batch and to the day's limit, are handed to Brevo.
   * Answers how many left. Without Brevo's key nothing is tried — the letters wait.
   */
  public synchronized int dispatch(Instant now) {
    String key = Env.get(Vars.BREVO_API_KEY);
    if (key == null || key.isBlank()) return 0;
    schema.ensure();
    long sentToday = tx.execute((status) -> letters.countByStatusAndSentAtAfter(MailStatus.SENT.wire(), now.minus(Duration.ofDays(1))));
    int room = (int) Math.max(0, dailyLimit() - sentToday);
    if (room == 0) return 0;
    List<MailLetter> due = tx.execute((status) -> letters.findDue(MailStatus.PENDING.wire(), now, PageRequest.of(0, Math.min(BATCH, room))));
    int sent = 0;
    for (MailLetter letter : due) {
      boolean wanted;
      try {
        wanted = tx.execute((status) -> stillWanted(letter));
      } catch (MailSwitches.Unavailable err) {
        break;
      }
      if (!wanted) {
        letter.setStatus(MailStatus.SKIPPED.wire());
        tx.execute((status) -> letters.save(letter));
        continue;
      }
      try {
        MailKind kind = Wire.of(MailKind.class, letter.getKind());
        if (TEMPLATED.contains(kind)) sendTemplate(kind, letter);
        else sender.send(new MailSender.Outgoing(kind == null ? MailKind.DIGEST : kind, Mail.familyFrom(), letter.getToEmail(), null, letter.getSubject(),
            letter.getBodyText(), letter.getBodyHtml(), null, List.of(), headersOf(letter)));
        letter.setStatus(MailStatus.SENT.wire());
        letter.setSentAt(Instant.now());
        letter.setLastError(null);
        sent++;
      } catch (RuntimeException err) {
        int attempts = letter.getAttempts() + 1;
        letter.setAttempts(attempts);
        String reason = err.getMessage() == null ? err.getClass().getSimpleName() : err.getMessage();
        letter.setLastError(reason.length() > MAX_ERROR ? reason.substring(0, MAX_ERROR) : reason);
        if (attempts >= MAX_ATTEMPTS) {
          letter.setStatus(MailStatus.FAILED.wire());
          log.error("[mail] letter {} given up after {} tries: {}", letter.getId(), attempts, reason);
        } else {
          letter.setDueAt(now.plus(RETRY_STEP.multipliedBy((long) attempts * attempts)));
          log.warn("[mail] letter {} not sent (try {}): {}", letter.getId(), attempts, reason);
        }
      }
      tx.execute((status) -> letters.save(letter));
    }
    return sent;
  }

  private void sendTemplate(MailKind kind, MailLetter letter) {
    com.fasterxml.jackson.databind.JsonNode made = Json.parse(letter.getBodyHtml());
    Map<String, String> variables = new LinkedHashMap<>();
    made.path(VARIABLES).properties().forEach((v) -> variables.put(v.getKey(), v.getValue().asText()));
    // A letter queued before one template held its three languages names its language in the template (`inactive-uk`).
    String stored = made.path(TEMPLATE).asText();
    MailTemplate template = MailTemplate.of(stored);
    Lang lang = MailTemplate.langOf(stored);
    if (lang == null) lang = Wire.of(Lang.class, letter.getLang());
    if (lang != null) variables.putIfAbsent(MailTemplate.LANG, lang.wire());
    sender.sendTemplate(kind, letter.getToEmail(), template == null ? stored : template.getBrevoName(), variables, letter.getSubject(), letter.getBodyText(), headersOf(letter), null);
  }

  /** A failed (or skipped) letter goes back into the queue. */
  public boolean retry(long id) {
    schema.ensure();
    return Boolean.TRUE.equals(tx.execute((status) -> letters.findById(id).map((letter) -> {
      letter.setStatus(MailStatus.PENDING.wire());
      letter.setAttempts(0);
      letter.setDueAt(Instant.now());
      letters.save(letter);
      return true;
    }).orElse(false)));
  }

  /** What the admin page shows: whether this instance sends, the day's limit, counts by status and the latest letters (no bodies). */
  public Map<String, Object> overview() {
    schema.ensure();
    return tx.execute((status) -> {
      Map<String, Object> counts = new LinkedHashMap<>();
      for (MailStatus s : MailStatus.values()) counts.put(s.wire(), 0L);
      for (Object[] row : letters.countByStatus()) counts.put((String) row[0], row[1]);
      List<Map<String, Object>> latest = letters.findAllByOrderByIdDesc(PageRequest.of(0, LIST)).stream().map((m) -> Json.map(
          MailFields.ID, m.getId(),
          MailFields.KIND, m.getKind(),
          MailFields.PARENT_ID, m.getParentId(),
          MailFields.TO, m.getToEmail(),
          MailFields.LANG, m.getLang(),
          MailFields.SUBJECT, m.getSubject(),
          MailFields.STATUS, m.getStatus(),
          MailFields.ATTEMPTS, m.getAttempts(),
          MailFields.ERROR, m.getLastError(),
          MailFields.CREATED_AT, Json.iso(m.getCreatedAt()),
          MailFields.DUE_AT, Json.iso(m.getDueAt()),
          MailFields.SENT_AT, Json.iso(m.getSentAt()))).toList();
      return Json.map(MailFields.SENDING, sendingOn(), MailFields.DAILY_LIMIT, dailyLimit(), MailFields.FROM, Mail.familyFrom(),
          MailFields.RECEIVING, com.pulsarkids.api.mail.core.WebhookToken.configured(), MailFields.COUNTS, counts, MailFields.LETTERS, latest);
    });
  }
}
