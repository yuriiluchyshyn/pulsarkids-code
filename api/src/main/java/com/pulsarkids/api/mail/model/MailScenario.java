package com.pulsarkids.api.mail.model;

import java.util.Arrays;
import java.util.Locale;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * A group of letters: the keyword every Brevo template of it starts with, before its dash (`START_PROGRAM-first-game`).
 * The admin's «Пошта» → «Сценарії» describes each (`game/src/pages/admin/mailScenarios.ts`); the account's timeline of
 * letters (`mail/timeline`) has one source per scenario. `family` — its letters go to a family (not to the owner);
 * `byBrevo` — one of Brevo's automations sends them, else our server.
 */
@Getter
@RequiredArgsConstructor
public enum MailScenario {
  START_PROGRAM(true, false),
  RETURN_PROGRAM(true, false),
  DISCOVER(true, false),
  PLAN_RHYTHM(true, false),
  ENGAGEMENT(true, true),
  DEMO(true, true),
  WEEKLY_REPORT(true, true),
  PLAN_WELCOME(true, true),
  LOCKED_GAMES(true, false),
  /** The activation letters: 15 minutes without a child, then 15 minutes of a child without a game. */
  NO_CHILD_REMINDER(true, false),
  CHILD_NO_FIRST_GAME(true, false),
  INACTIVE(true, false),
  NOTICE(true, false),
  WITHDRAWAL(true, false),
  OWNER_ANSWER(true, false),
  /** A letter of news (`NEWS-new-design`): sent once by hand as a Brevo campaign to the list «Новини». */
  NEWS(true, true),
  /** A letter of the site's form: it goes to the owner, never to a family. */
  SITE_LETTER(false, false),
  /** A letter Brevo has for the address that is none of our templates (Brevo's own, or a template since removed). */
  BREVO(true, true);

  private static final char DASH = '-';
  /** The names engagement templates had before they began with their scenario's keyword. */
  private static final String[] OLD_ENGAGEMENT = {"engagement-", "auto-engagement-"};

  private final boolean family;
  private final boolean byBrevo;

  /** The scenario of a template's name, or `BREVO` when the name is none of ours. */
  public static MailScenario of(String template) {
    if (template == null || template.isBlank()) return BREVO;
    MailTemplate known = MailTemplate.of(template);
    String name = known != null ? known.getBrevoName() : template;
    for (String old : OLD_ENGAGEMENT) if (name.startsWith(old)) return ENGAGEMENT;
    int dash = name.indexOf(DASH);
    if (dash <= 0) return BREVO;
    String key = name.substring(0, dash).toUpperCase(Locale.ROOT);
    return Arrays.stream(values()).filter((one) -> one != BREVO && one.name().equals(key)).findFirst().orElse(BREVO);
  }

  /** Whether a template's name is one of ours (any scenario but `BREVO`). */
  public static boolean ours(String template) {
    return of(template) != BREVO;
  }
}
