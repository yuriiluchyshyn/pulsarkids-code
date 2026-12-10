package com.pulsarkids.api.mail.model;

import com.pulsarkids.api.common.i18n.Plural;
import java.util.Arrays;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;

/** The words of the mail module's letters, kept in `messages/mail*_<lang>.properties` under `key` (read through `Messages`). */
@Getter
@AllArgsConstructor
public enum MailText {
  DIGEST_SUBJECT("mail.digest.subject"),
  DIGEST_SUBJECT_QUIET("mail.digest.subjectQuiet"),
  DIGEST_INTRO("mail.digest.intro"),
  DIGEST_INTRO_QUIET("mail.digest.introQuiet"),
  DIGEST_TASKS("mail.digest.tasks"),
  DIGEST_ARTIFACTS("mail.digest.artifacts"),
  DIGEST_STEPS("mail.digest.steps"),
  DIGEST_NEW_GAMES("mail.digest.newGames"),
  DIGEST_GOAL("mail.digest.goal"),
  DIGEST_QUIET_CHILD("mail.digest.quietChild"),
  DIGEST_QUIET_NEXT("mail.digest.quietNext"),
  DIGEST_STRONG("mail.digest.strong"),
  DIGEST_STEADY("mail.digest.steady"),
  DIGEST_BRAVE("mail.digest.brave"),
  DIGEST_LITTLE("mail.digest.little"),
  DIGEST_PLAYED("mail.digest.played"),
  DIGEST_PLAYED_COUNT("mail.digest.playedCount"),
  DIGEST_CLIMBED("mail.digest.climbed"),
  DIGEST_CLIMBED_ONE("mail.digest.climbedOne"),
  DIGEST_LEARNED("mail.digest.learned"),
  DIGEST_FACT("mail.digest.fact"),
  DIGEST_FACTS("mail.digest.facts"),
  DIGEST_REVIEW("mail.digest.review"),
  DIGEST_REVIEW_TWO("mail.digest.reviewTwo"),
  DIGEST_NEXT("mail.digest.next"),
  DIGEST_TALK_FACT("mail.digest.talkFact"),
  DIGEST_TALK_QUIET("mail.digest.talkQuiet"),
  DIGEST_TITLE_REVIEW("mail.digest.title.review"),
  DIGEST_TITLE_NEXT("mail.digest.title.next"),
  DIGEST_TITLE_QUIET("mail.digest.title.quiet"),
  DIGEST_NAMED("mail.digest.named"),
  LOCKED_SUBJECT("mail.locked.subject"),
  LOCKED_LINE("mail.locked.line"),
  NO_CHILD_SUBJECT("mail.activation.noChild.subject"),
  NO_CHILD_TEXT("mail.activation.noChild.text"),
  FIRST_GAME_SUBJECT("mail.activation.firstGame.subject"),
  FIRST_GAME_TEXT("mail.activation.firstGame.text"),
  /** The greeting of a plan bought or changed (`PlanWelcomeLetter`): the plan's name in each; the trial's last day. */
  PLAN_WELCOME_SUBJECT("mail.plan_welcome.subject"),
  PLAN_WELCOME_TITLE("mail.plan_welcome.title"),
  PLAN_WELCOME_INTRO("mail.plan_welcome.intro"),
  PLAN_WELCOME_TRIAL("mail.plan_welcome.trial"),
  /** The numbers in the plan's lines (`{kids}`, `{minutes}`, `{games}`, `{open_games}`, `{topics}`), as its card says them. */
  PLAN_WELCOME_KIDS("mail.plan_welcome.kids", true),
  PLAN_WELCOME_MINUTES("mail.plan_welcome.minutes", true),
  PLAN_WELCOME_GAMES("mail.plan_welcome.games", true),
  PLAN_WELCOME_TOPICS("mail.plan_welcome.topics", true),
  PLAN_WELCOME_GAMES_SOME("mail.plan_welcome.gamesSome"),
  PLAN_WELCOME_GAMES_ALL("mail.plan_welcome.gamesAll"),
  /** The note of a DISCOVER letter about what the family's plan lacks: the plan that has it. */
  DISCOVER_PLAN_BASIC("mail.discover.plan.basic"),
  DISCOVER_PLAN_FAMILY("mail.discover.plan.family"),
  DISCOVER_PLAN_MAX("mail.discover.plan.max"),
  /** The one letter a demo account gets (`DemoLetter`). */
  DEMO_SUBJECT("mail.demo.subject", true),
  DEMO_TEXT("mail.demo.text", true),
  /** The demo's days in it (`DemoTerms.days`, Stripe's `demo_days`): the title, the first lines, «days 1–N», «from day N+1». */
  DEMO_TITLE("mail.demo.title", true),
  DEMO_TERMS("mail.demo.terms", true),
  DEMO_WEEK("mail.demo.week", true),
  DEMO_AFTER("mail.demo.after"),
  /** Family's card in it: the badge and the button, with Family's free days from Stripe or without them. */
  DEMO_BADGE("mail.demo.badge"),
  DEMO_BADGE_TRIAL("mail.demo.badge.trial", true),
  DEMO_UPGRADE("mail.demo.upgrade"),
  DEMO_UPGRADE_TRIAL("mail.demo.upgrade.trial", true),
  /** Texts with a number keep a key per form (`common/i18n/Plural`): `<key>.one|few|many`. */
  ENGAGEMENT_PROGRESS("mail.engagement.progress", true),
  ENGAGEMENT_PROGRESS_WEEK("mail.engagement.progressWeek", true),
  ENGAGEMENT_FREE_GAMES("mail.engagement.freeGames", true),
  ENGAGEMENT_GAMES("mail.engagement.games", true),
  ENGAGEMENT_CHILDREN("mail.engagement.children", true),
  ENGAGEMENT_0_SUBJECT("mail.engagement.0.subject"),
  ENGAGEMENT_FREE_PLAN("mail.engagement.freePlan"),
  ENGAGEMENT_1_PLAYED_SUBJECT("mail.engagement.1.played.subject"),
  ENGAGEMENT_1_NEW_SUBJECT("mail.engagement.1.new.subject"),
  ENGAGEMENT_3_PLAYED_SUBJECT("mail.engagement.3.played.subject"),
  ENGAGEMENT_3_NEW_SUBJECT("mail.engagement.3.new.subject"),
  ENGAGEMENT_3_ASK("mail.engagement.3.ask"),
  ENGAGEMENT_7_PLAYED_SUBJECT("mail.engagement.7.played.subject"),
  ENGAGEMENT_7_PLAYED_SUBJECT_PLAIN("mail.engagement.7.played.subjectPlain"),
  ENGAGEMENT_7_PLAYED_INTRO("mail.engagement.7.played.intro"),
  ENGAGEMENT_7_PLAYED_INTRO_PLAIN("mail.engagement.7.played.introPlain"),
  ENGAGEMENT_7_NEW_SUBJECT("mail.engagement.7.new.subject", true),
  ENGAGEMENT_7_NEW_SUBJECT_PLAIN("mail.engagement.7.new.subjectPlain"),
  ENGAGEMENT_7_NEW_INTRO("mail.engagement.7.new.intro", true),
  ENGAGEMENT_7_NEW_INTRO_PLAIN("mail.engagement.7.new.introPlain"),
  ENGAGEMENT_SUBJECT_CAMPAIGN("mail.engagement.subjectCampaign"),
  ENGAGEMENT_14_PLAYED_SUBJECT("mail.engagement.14.played.subject"),
  ENGAGEMENT_14_PLAYED_SUBJECT_EU("mail.engagement.14.played.subjectEu"),
  ENGAGEMENT_14_PLAYED_SUBJECT_PLAIN("mail.engagement.14.played.subjectPlain"),
  ENGAGEMENT_14_NEW_SUBJECT("mail.engagement.14.new.subject"),
  ENGAGEMENT_14_NEW_SUBJECT_PLAIN("mail.engagement.14.new.subjectPlain"),
  ENGAGEMENT_14_ASK("mail.engagement.14.ask"),
  ENGAGEMENT_YEAR_TITLE("mail.engagement.year.title"),
  ENGAGEMENT_YEAR_TITLE_PERCENT("mail.engagement.year.titlePercent"),
  ENGAGEMENT_YEAR_FIRST("mail.engagement.year.first"),
  ENGAGEMENT_YEAR_PLAIN("mail.engagement.year.plain"),
  ENGAGEMENT_YEAR_THEN("mail.engagement.year.then"),
  ENGAGEMENT_MONTH_TITLE("mail.engagement.month.title"),
  ENGAGEMENT_MONTH_TITLE_PERCENT("mail.engagement.month.titlePercent"),
  ENGAGEMENT_MONTH_FIRST("mail.engagement.month.first"),
  ENGAGEMENT_MONTH_PLAIN("mail.engagement.month.plain"),
  ENGAGEMENT_MONTH_THEN("mail.engagement.month.then"),
  ENGAGEMENT_LOWEST("mail.engagement.lowest"),
  ENGAGEMENT_PERSONAL("mail.engagement.personal"),
  ENGAGEMENT_TAX("mail.engagement.tax"),
  ENGAGEMENT_CAMPAIGN("mail.engagement.campaign"),
  ENGAGEMENT_NOTE_TRIAL("mail.engagement.note.trial", true),
  ENGAGEMENT_NOTE_UNTIL("mail.engagement.note.until"),
  ENGAGEMENT_NOTE_CANCEL("mail.engagement.note.cancel"),
  FOOTER_UNSUBSCRIBE("mail.footer.unsubscribe"),
  PREVIEW_PREFIX("mail.preview.prefix"),
  INACTIVE_SUBJECT("mail.inactive.subject"),
  INACTIVE_BODY("mail.inactive.body"),
  INACTIVE_KEEP("mail.inactive.keep"),
  NOTICE_SUBJECT_TERMS("mail.notice.subject.terms"),
  NOTICE_SUBJECT_PRICE("mail.notice.subject.price"),
  NOTICE_SUBJECT_PRIVACY("mail.notice.subject.privacy"),
  NOTICE_RIGHT_TERMS("mail.notice.right.terms"),
  NOTICE_RIGHT_PRICE("mail.notice.right.price"),
  NOTICE_RIGHT_PRIVACY("mail.notice.right.privacy"),
  NOTICE_FROM("mail.notice.from");

  private final String key;
  /** A text with a number: its words are kept under `key.one`, `key.few` and `key.many` (`common/i18n/Plural`). */
  private final boolean plural;

  MailText(String key) {
    this(key, false);
  }

  /** Every key the text is kept under. */
  public List<String> keys() {
    return plural ? Arrays.stream(Plural.Form.values()).map((form) -> key + form.getSuffix()).toList() : List.of(key);
  }
}
