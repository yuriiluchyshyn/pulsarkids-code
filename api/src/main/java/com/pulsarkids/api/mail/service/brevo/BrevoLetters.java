package com.pulsarkids.api.mail.service.brevo;

import com.pulsarkids.api.core.brevo.Brevo;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailStatus;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.service.delivery.MailSender;
import com.pulsarkids.api.model.Lang;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * The letters Brevo's automations send (`scripts/brevo-workflow.mjs`): the demo's, the weekly report, the greeting of a
 * new plan. The server writes what the letter says on the family's contact (`MailTemplate.attribute`) and puts the
 * contact in the automation's list — out first, so joining starts the automation again; the automation sends the
 * letter and takes the contact out. The journal (`wk_mail_log`) gets the letter as handed over (Brevo has no id of it
 * yet). Without Brevo there is no other way: the letter is written down as not sent, and it is an error in the log.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class BrevoLetters {
  /** Why a letter was not handed over: Brevo's contacts are off here (`Brevo.on`). */
  public static final String BREVO_OFF = "brevo_off";

  private final BrevoSync sync;
  private final BrevoLists lists;
  private final MailSender sender;

  /** A letter of an automation: what fills its template, its subject, and its text for the journal. */
  public record Letter(MailKind kind, MailTemplate template, String to, Map<String, String> variables, String subject, String text) {}

  /** Hands the letter to its automation; false — it did not go (written down, and logged as an error). */
  public boolean hand(Letter letter) {
    try {
      deliver(letter);
      sender.note(letter.kind(), letter.to(), letter.subject(), letter.text(), null, MailStatus.SENT, null);
      return true;
    } catch (RuntimeException err) {
      log.error("[mail] {} letter to {} not handed to Brevo: {}", letter.kind().wire(), letter.to(), err.getMessage());
      sender.note(letter.kind(), letter.to(), letter.subject(), letter.text(), null, MailStatus.FAILED, err.getMessage());
      return false;
    }
  }

  /** Writes the letter on the contact and starts its automation. The stand-in of the tests keeps it instead. */
  protected void deliver(Letter letter) {
    if (!Brevo.on()) throw new IllegalStateException(BREVO_OFF);
    long list = lists.id(letter.template().getList());
    sync.write(letter.to(), attributesOf(letter), List.of(), List.of(list));
    sync.write(letter.to(), Map.of(), List.of(list), List.of());
  }

  /**
   * Sends a letter of an automation's template at once, to `to` (the owner's preview, the owner's «send now»): its
   * words go on that contact first, as the template reads them, and along as parameters.
   */
  public String now(Letter letter, Lang lang, Map<String, String> headers) {
    if (Brevo.on()) sync.write(letter.to(), attributesOf(letter), List.of(), List.of());
    Map<String, String> params = new LinkedHashMap<>(letter.variables());
    params.put(MailTemplate.LANG, lang.wire());
    return sender.sendTemplate(letter.kind(), letter.to(), letter.template().getBrevoName(), params, letter.subject(), letter.text(), headers, null);
  }

  /** The letter's words as the contact's attributes, its subject among them. */
  public static Map<String, Object> attributesOf(Letter letter) {
    Map<String, Object> out = new LinkedHashMap<>();
    letter.variables().forEach((name, value) -> out.put(letter.template().attribute(name), value));
    out.put(letter.template().attribute(MailTemplate.SUBJECT), letter.subject());
    return out;
  }
}
