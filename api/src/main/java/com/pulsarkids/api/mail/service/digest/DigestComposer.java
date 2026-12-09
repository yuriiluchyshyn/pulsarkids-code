package com.pulsarkids.api.mail.service.digest;

import com.pulsarkids.api.core.brevo.Mail;
import com.pulsarkids.api.core.content.FactBook;
import com.pulsarkids.api.core.content.TalkBook;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.child.progress.ChildFactRepository;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.DigestNarrativeEngine;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.mail.model.digest.DigestSubject;
import com.pulsarkids.api.mail.service.brevo.BrevoLetters;
import com.pulsarkids.api.model.Gender;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.i18n.Messages;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * The words of a digest: the story of each child, its numbers and the focus of the week, in the family's language.
 */
@Component
@RequiredArgsConstructor
class DigestComposer {
  private static final String JOIN = ", ";
  private static final String INTRO = "INTRO";
  private static final String STORY = "STORY";
  private static final String FOCUS_TITLE = "FOCUS_TITLE";
  private static final String FOCUS = "FOCUS";
  private static final String TALK = "TALK";
  private static final String NUMBERS = "NUMBERS";

  private final ChildFactRepository facts;
  private final Messages messages;

  private DigestNarrativeEngine.Words wordsIn(Lang lang) {
    return new DigestNarrativeEngine.Words() {
      @Override
      public Lang lang() {
        return lang;
      }

      @Override
      public String say(MailText text, Object... holes) {
        return messages.text(text.getKey(), lang, holes);
      }

      @Override
      public String key(String key, Object... holes) {
        return messages.text(key, lang, holes);
      }

      @Override
      public Optional<TalkBook.Said> talk(String game, int level, String name, int gender, int pick) {
        return TalkBook.say(game, lang, level, name, gender, pick);
      }
    };
  }

  /** The week's counters of a child, a line each: the story is above them. */
  private String numbersOf(ChildWeek w, DigestNarrativeEngine.Words words) {
    Digest.Week week = w.week();
    List<String> lines = new ArrayList<>();
    if (!week.quiet()) {
      lines.add(words.say(MailText.DIGEST_TASKS, String.valueOf(week.tasks())));
      if (week.artifacts() > 0) lines.add(words.say(MailText.DIGEST_ARTIFACTS, String.valueOf(week.artifacts())));
      for (Map.Entry<DigestSubject, Integer> s : week.steps().entrySet()) {
        lines.add(words.say(MailText.DIGEST_STEPS, words.key(s.getKey().textKey()), String.valueOf(s.getValue())));
      }
      if (week.newGames() > 0) lines.add(words.say(MailText.DIGEST_NEW_GAMES, String.valueOf(week.newGames())));
    }
    if (w.goal() != null) lines.add(words.say(MailText.DIGEST_GOAL, w.goal().getReward(), String.valueOf(w.goal().getAmount())));
    return lines.isEmpty() ? "" : String.join("\n", lines);
  }

  /** The letter of an account for the week since its children's bases, or empty when no child has ever played. */
  Optional<Made> compose(Parent parent, List<ChildWeek> weeks, String to, MailKind kind, String weekKey) {
    List<ChildWeek> told = weeks.stream().filter((w) -> w.week().everPlayed()).toList();
    if (told.isEmpty()) return Optional.empty();
    Lang lang = Digest.langOf(parent.getLang(), parent.getCountry());
    DigestNarrativeEngine.Words words = wordsIn(lang);
    boolean quiet = told.stream().allMatch((w) -> w.week().quiet());
    String names = told.stream().map((w) -> w.child().getName()).collect(Collectors.joining(JOIN));
    String subject = quiet ? words.say(MailText.DIGEST_SUBJECT_QUIET) : words.say(MailText.DIGEST_SUBJECT, names);
    if (kind == MailKind.PREVIEW) subject = words.say(MailText.PREVIEW_PREFIX, parent.getEmail()) + subject;

    boolean several = told.size() > 1;
    boolean hard = false;
    Map<String, String> parts = new LinkedHashMap<>();
    for (String part : List.of(STORY, FOCUS, TALK, NUMBERS)) parts.put(part, "");
    for (ChildWeek w : told) {
      DigestNarrativeEngine.Told says = DigestNarrativeEngine.tell(new DigestNarrativeEngine.Input(w.child().getName(), Wire.of(Gender.class, w.child().getGender()), w.week(), w.played(),
          textsOf(w.facts(), lang), w.now().steps(), w.moved(), (long) Objects.hash(w.child().getId(), weekKey)), words);
      Map<String, String> next = new LinkedHashMap<>();
      next.put(STORY, joined(parts.get(STORY), says.story()));
      next.put(FOCUS, joined(parts.get(FOCUS), several ? words.say(MailText.DIGEST_NAMED, w.child().getName(), says.focus()) : says.focus()));
      // A question for dinner about each child who played; a quiet week has one for the whole family.
      boolean asks = quiet ? parts.get(TALK).isEmpty() : !w.week().quiet();
      String question = several && !quiet ? w.child().getName() + "\n" + says.talk() : says.talk();
      next.put(TALK, asks ? joined(parts.get(TALK), question) : parts.get(TALK));
      String numbers = numbersOf(w, words);
      next.put(NUMBERS, numbers.isEmpty() ? parts.get(NUMBERS) : joined(parts.get(NUMBERS), w.child().getName() + "\n" + numbers));
      // A template's variable holds so much; a family with more children than fit reads of the first ones.
      if (next.values().stream().anyMatch((text) -> text.length() > Mail.MAX_VARIABLE)) break;
      parts.putAll(next);
      hard |= says.hard();
    }
    Map<String, String> variables = new LinkedHashMap<>(parts);
    variables.put(INTRO, words.say(quiet ? MailText.DIGEST_INTRO_QUIET : MailText.DIGEST_INTRO));
    variables.put(FOCUS_TITLE, words.say(quiet ? MailText.DIGEST_TITLE_QUIET : hard ? MailText.DIGEST_TITLE_REVIEW : MailText.DIGEST_TITLE_NEXT));
    variables.put("CABINET_URL", MailLinks.cabinet());
    variables.put("MANAGE_URL", MailLinks.manage(parent.getId()));
    return Optional.of(new Made(kind, to, lang, variables, subject));
  }

  /** The text put after what is there, escaped for the letter's HTML, as a paragraph of its own. */
  private static String joined(String before, String text) {
    if (text.isEmpty()) return before;
    return before.isEmpty() ? MailHtml.escape(text) : before + "\n\n" + MailHtml.escape(text);
  }

  private static List<String> textsOf(List<String> ids, Lang lang) {
    Map<String, String> texts = FactBook.texts(ids, lang);
    return ids.stream().map(texts::get).filter(Objects::nonNull).toList();
  }

  /** A digest as Brevo is given it: what fills its template (`MailTemplate.DIGEST`). */
  public record Made(MailKind kind, String to, Lang lang, Map<String, String> variables, String subject) {
    BrevoLetters.Letter letter() {
      return new BrevoLetters.Letter(kind, MailTemplate.DIGEST, to, variables, subject, textOf(this));
    }
  }

  /** The letter's text twin: as the journal keeps it and as a mail client without HTML shows it. */
  private static String textOf(Made made) {
    return Stream.of(INTRO, STORY, FOCUS_TITLE, FOCUS, TALK, NUMBERS).map(made.variables()::get).filter((part) -> !part.isEmpty()).collect(Collectors.joining("\n\n"));
  }
}
