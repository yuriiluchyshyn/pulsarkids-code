package com.pulsarkids.api.mail.service;

import com.pulsarkids.api.core.marketing.Availability;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.data.MailAnswerEntry;
import com.pulsarkids.api.mail.data.MailAnswerRepository;
import com.pulsarkids.api.mail.model.EngagementStep;
import com.pulsarkids.api.mail.model.MailAnswer;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.service.schema.SchemaService;
import java.time.Instant;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/** What families answer to the questions of the engagement letters, and the owner's view of it («Пошта» → «Відповіді»). */
@Service
@RequiredArgsConstructor
public class MailAnswers {
  public static final int PAGE = 50;
  public static final int MAX_COMMENT = 1000;

  private final MailAnswerRepository answers;
  private final ParentRepository parents;
  private final SchemaService schema;
  private final TransactionTemplate tx;

  /** What the family answered to the letter before, or null. */
  public Map<String, Object> read(long parentId, EngagementStep letter) {
    schema.ensure();
    return tx.execute((status) -> answers.findById(new MailAnswerEntry.Key((int) parentId, letter.wire()))
        .map((one) -> Json.map(MailFields.ANSWER, one.getAnswer(), MailFields.COMMENT, one.getComment())).orElse(null));
  }

  /** Keeps the answer in place of the one before. */
  public void keep(long parentId, MailAnswer answer, String comment, Instant now) {
    schema.ensure();
    String said = comment == null || comment.isBlank() ? null : comment.strip();
    if (said != null && said.length() > MAX_COMMENT) throw new HttpError(ApiError.INVALID_REQUEST);
    tx.executeWithoutResult((status) -> {
      if (!parents.existsById((int) parentId)) throw new HttpError(ApiError.ACCOUNT_NOT_FOUND);
      MailAnswerEntry.Key key = new MailAnswerEntry.Key((int) parentId, answer.getLetter().wire());
      MailAnswerEntry entry = answers.findById(key).orElseGet(() -> new MailAnswerEntry(key));
      entry.setAnswer(answer.wire());
      entry.setComment(said);
      entry.setAnsweredAt(now);
      answers.save(entry);
    });
  }

  /** What the owner asks for: nulls — any; days — both included, by Kyiv. */
  public record Filter(EngagementStep letter, Lang lang, String country, LocalDate from, LocalDate to, int page) {}

  private static Lang langOf(Parent parent) {
    return Digest.langOf(parent.getLang(), parent.getCountry());
  }

  private static boolean suits(Filter filter, Parent parent) {
    if (parent == null) return false;
    if (filter.lang() != null && langOf(parent) != filter.lang()) return false;
    return filter.country() == null || filter.country().equalsIgnoreCase(parent.getCountry());
  }

  private static boolean within(Filter filter, Instant at) {
    LocalDate day = at.atZone(Availability.OPENING_ZONE).toLocalDate();
    return (filter.from() == null || !day.isBefore(filter.from())) && (filter.to() == null || !day.isAfter(filter.to()));
  }

  /** How many answered what (Brevo sends the letters, so who got one is seen in Brevo), and a page of the answers, newest first. */
  public Map<String, Object> all(Filter filter) {
    schema.ensure();
    return tx.execute((status) -> {
      Map<Integer, Parent> everyone = parents.findAll().stream().collect(Collectors.toMap(Parent::getId, Function.identity()));
      List<MailAnswerEntry> found = answers.findAllByOrderByAnsweredAtDesc().stream()
          .filter((one) -> suits(filter, everyone.get(one.getId().parentId())) && within(filter, one.getAnsweredAt())).toList();
      List<Map<String, Object>> letters = MailAnswer.letters().stream().map((letter) -> {
        List<MailAnswerEntry> of = found.stream().filter((one) -> letter.wire().equals(one.getId().letter())).toList();
        Map<String, Object> counts = new LinkedHashMap<>();
        MailAnswer.of(letter).forEach((answer) -> counts.put(answer.wire(), of.stream().filter((one) -> answer.wire().equals(one.getAnswer())).count()));
        return Json.map(MailFields.LETTER, letter.wire(), MailFields.ANSWERED, of.size(), MailFields.COUNTS, counts);
      }).toList();
      List<MailAnswerEntry> listed = filter.letter() == null ? found : found.stream().filter((one) -> filter.letter().wire().equals(one.getId().letter())).toList();
      List<Map<String, Object>> rows = listed.stream().skip((long) (Math.max(1, filter.page()) - 1) * PAGE).limit(PAGE).map((one) -> {
        Parent parent = everyone.get(one.getId().parentId());
        return Json.map(
            MailFields.PARENT_ID, parent.getId(),
            MailFields.EMAIL, parent.getEmail(),
            MailFields.LANG, langOf(parent).wire(),
            Fields.COUNTRY, parent.getCountry() == null ? null : parent.getCountry().toUpperCase(Locale.ROOT),
            MailFields.LETTER, one.getId().letter(),
            MailFields.ANSWER, one.getAnswer(),
            MailFields.COMMENT, one.getComment(),
            Fields.AT, Json.iso(one.getAnsweredAt()));
      }).toList();
      List<String> countries = everyone.values().stream().map(Parent::getCountry).filter((one) -> one != null && !one.isBlank()).map((one) -> one.toUpperCase(Locale.ROOT)).distinct().sorted().toList();
      return Json.map(MailFields.LETTERS, letters, Fields.COUNTRIES, countries, MailFields.ROWS, rows, MailFields.TOTAL, listed.size(), Fields.PAGE, Math.max(1, filter.page()), MailFields.PAGE_SIZE, PAGE);
    });
  }
}
