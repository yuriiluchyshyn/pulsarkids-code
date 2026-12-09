package com.pulsarkids.api.mail.model.programmes;

import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.brevo.BrevoAttribute;
import java.time.Duration;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * The two information programmes for families whose children do not play (docs/specs/features/info-programmes.feature).
 * Each letter is a template of Brevo named `prefix` + its topic (`START_PROGRAM-first-game`); a new template with the
 * prefix joins the programme by itself, a template switched off in Brevo is not sent. What a family got lives only on
 * its contact: `sent` — the topics, comma-separated; `at` — when the last letter of the programme went.
 */
@Getter
@RequiredArgsConstructor
public enum InfoProgramme {
  /** The children played on fewer than `Programmes.STARTED_DAYS` days: why to begin, the values, what the game helps with. */
  START("START_PROGRAM-", Duration.ofDays(3), BrevoAttribute.START_PROGRAM_SENT, BrevoAttribute.START_PROGRAM_AT, MailKind.START_PROGRAM),
  /** The children played and stopped: what the game and the cabinet can do, the values. */
  RETURN("RETURN_PROGRAM-", Duration.ofDays(5), BrevoAttribute.RETURN_PROGRAM_SENT, BrevoAttribute.RETURN_PROGRAM_AT, MailKind.RETURN_PROGRAM);

  private final String prefix;
  /** How long nobody played and no letter of this programme went before the next one goes. */
  private final Duration pause;
  private final BrevoAttribute sent;
  private final BrevoAttribute at;
  private final MailKind kind;

  /** The template of a topic. */
  public String template(String topic) {
    return prefix + topic;
  }

  /** The topic of a template of this programme, or null when the name is another's. */
  public String topicOf(String template) {
    return template != null && template.startsWith(prefix) && template.length() > prefix.length() ? template.substring(prefix.length()) : null;
  }
}
