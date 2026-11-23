package com.pulsarkids.api.site.service;

import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.service.MailSender;
import com.pulsarkids.api.core.Env;
import com.pulsarkids.api.core.FeedbackRules;
import com.pulsarkids.api.core.Mail;
import com.pulsarkids.api.core.Secrets;
import com.pulsarkids.api.core.Vars;
import com.pulsarkids.api.data.entity.Feedback;
import com.pulsarkids.api.model.FeedbackKind;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Text;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.FeedbackService;
import com.pulsarkids.api.service.Messages;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * The letters from the public site («Написати нам»): who may add files to one
 * (`uploadToken`), how a sender is counted (`senderOf`), forwarding a letter to
 * the owner's mailbox in the owner's language (`deliver`) and answering its
 * sender in theirs (`mailReply`). The site sends them through
 * `SiteLettersController`; the owner reads and answers them through
 * `AdminFeedbackController`. The letters themselves are kept by `FeedbackService`.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SiteLetterService {
  /** Where the owner's side of the letters is, on the parents' portal. */
  private static final String ADMIN_PAGE = "/admin/feedback";
  /** What a letter's upload ticket is made from. */
  private static final String TICKET = "feedback:";

  /** How a letter is laid out, whatever its language. */
  private static final String RULE = "—";
  private static final String LIST = ", ";
  private static final String QUOTE = "> ";
  private static final String SIGNATURE = "— Pulsar Kids";
  private static final Pattern LOCAL = Pattern.compile("^(localhost|127\\.|10\\.|192\\.168\\.)|\\.vercel\\.app$");
  private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("dd.MM.yyyy").withZone(ZoneId.of("Europe/Kyiv"));

  private final FeedbackService feedback;
  private final Messages messages;
  private final MailSender mailer;

  /** Lets the sender of a letter — and nobody else — add its files. */
  public static String uploadToken(long id) {
    return Secrets.ticket(TICKET + id);
  }

  /** The sender's address is kept only as a hash, to count letters per sender. */
  public static String senderOf(String clientIp) {
    return Secrets.sha256Hex(Env.jwtSecret() + ":" + clientIp).substring(0, 32);
  }

  /** Where the owner answers: the admin page lives on the parents' portal. */
  public static String adminUrl(String host) {
    String own = Env.get(Vars.PARENTS_URL, "").strip().replaceFirst("/+$", "");
    if (!own.isEmpty()) return own + ADMIN_PAGE;
    // A developer's machine: the game's dev server holds both portals.
    if (host.isEmpty() || LOCAL.matcher(host).find()) return "http://" + (host.isEmpty() ? "localhost" : host.replaceFirst(":\\d+$", "")) + ":4321/admin/feedback";
    return com.pulsarkids.api.core.Portals.parentsOf("https://" + host) + ADMIN_PAGE;
  }

  /** The language the owner reads their mail in (`OWNER_LANG`; Ukrainian unless said otherwise). */
  private static Lang ownerLang() {
    Lang lang = Wire.of(Lang.class, Env.get(Vars.OWNER_LANG));
    return lang == null ? Lang.DEFAULT : lang;
  }

  /** The language a letter was written in — the one its sender is answered in. */
  private static Lang langOf(Feedback letter) {
    Lang lang = Wire.of(Lang.class, letter.getLang());
    return lang == null ? Lang.DEFAULT : lang;
  }

  private String megabytes(long bytes, Lang lang) {
    return messages.of(Text.MAIL_LETTER_MEGABYTES, lang, String.format(Locale.ROOT, "%.1f", bytes / 1024.0 / 1024.0));
  }

  /**
   * Forward a letter to the owner's mailbox with whatever files have arrived —
   * in the owner's language. Never throws: the outcome is written to the letter
   * (`mailedAt` / `mailError`), and the files stay in the database until the
   * letter has really left.
   */
  public boolean deliver(Feedback letter, String host) {
    try {
      Lang lang = ownerLang();
      List<FeedbackRules.FileInfo> files = FeedbackService.filesOf(letter);
      List<Mail.Attachment> attachments = new ArrayList<>();
      List<String> lost = new ArrayList<>();
      for (int index = 0; index < files.size(); index += 1) {
        FeedbackRules.FileInfo file = files.get(index);
        List<String> parts = feedback.fileParts(letter.getId(), index);
        if (parts.size() == FeedbackRules.partCount(file.size())) attachments.add(new Mail.Attachment(file.name(), String.join("", parts)));
        else lost.add(file.name());
      }
      FeedbackKind kind = Wire.of(FeedbackKind.class, letter.getKind());
      String kindName = kind == null ? letter.getKind() : messages.of(kind, lang);
      boolean noAddress = letter.getEmail() == null || letter.getEmail().isEmpty();
      List<String> lines = new ArrayList<>(List.of(
          letter.getMessage(),
          "",
          RULE,
          messages.of(Text.MAIL_LETTER_KIND, lang, kindName),
          messages.of(Text.MAIL_LETTER_FROM, lang, noAddress ? messages.of(Text.MAIL_LETTER_NO_ADDRESS, lang) : letter.getEmail())));
      if (!files.isEmpty()) {
        lines.add(messages.of(Text.MAIL_LETTER_FILES, lang, String.join(LIST, files.stream().map((f) -> f.name() + " (" + megabytes(f.size(), lang) + ")").toList())));
      }
      if (!lost.isEmpty()) lines.add(messages.of(Text.MAIL_LETTER_LOST, lang, String.join(LIST, lost)));
      lines.add(messages.of(Text.MAIL_LETTER_BROWSER, lang, letter.getUserAgent() == null || letter.getUserAgent().isEmpty() ? RULE : letter.getUserAgent()));
      lines.add(messages.of(Text.MAIL_LETTER_ANSWER_AT, lang, adminUrl(host)));

      // Recorded in the conversation of the person who wrote (the admin's «Пошта»), files by name only.
      mailer.send(new MailSender.Outgoing(MailKind.FEEDBACK, Mail.ownerFrom(), Mail.ownerMailbox(), noAddress ? Mail.ownerMailbox() : letter.getEmail(),
          messages.of(Text.MAIL_LETTER_SUBJECT, lang, kindName, String.valueOf(letter.getId())),
          String.join("\n", lines), null, noAddress ? null : letter.getEmail(), attachments, java.util.Map.of()));
      feedback.markMailed(letter.getId(), null);
      return true;
    } catch (Exception err) {
      log.error("[feedback] letter {} not mailed: {}", letter.getId(), err.getMessage());
      try {
        feedback.markMailed(letter.getId(), String.valueOf(err.getMessage()));
      } catch (Exception ignored) {
        // the letter itself is kept; only the note about the failure is lost
      }
      return false;
    }
  }

  /** The owner's answer, sent to the address the letter came with — in the language the letter was written in. */
  public void mailReply(Feedback letter, String reply) {
    Lang lang = langOf(letter);
    StringBuilder quoted = new StringBuilder();
    for (String line : letter.getMessage().split("\n", -1)) quoted.append(quoted.isEmpty() ? "" : "\n").append(QUOTE).append(line);
    mailer.send(MailSender.Outgoing.toFamily(MailKind.REPLY, letter.getEmail(),
        messages.of(Text.MAIL_REPLY_SUBJECT, lang),
        reply + "\n\n" + SIGNATURE + "\n\n" + messages.of(Text.MAIL_REPLY_YOU_WROTE, lang, DAY.format(letter.getCreatedAt())) + "\n" + quoted));
  }
}
