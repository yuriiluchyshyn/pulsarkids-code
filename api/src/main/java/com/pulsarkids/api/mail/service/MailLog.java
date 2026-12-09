package com.pulsarkids.api.mail.service;

import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.data.MailEntry;
import com.pulsarkids.api.mail.data.MailEntryRepository;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.schema.SchemaService;
import com.pulsarkids.api.core.marketing.Availability;
import jakarta.persistence.criteria.Predicate;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/** The journal by its filters, a page at a time — «Пошта» → «Листування» (docs/specs/features/admin-mailings.feature). */
@Service
@RequiredArgsConstructor
public class MailLog {
  public static final int PAGE = 50;
  private static final String CREATED_AT = "createdAt";
  private static final String ANY = "%";
  private static final char ESCAPE = '\\';

  private final MailEntryRepository journal;
  private final SchemaService schema;
  private final TransactionTemplate tx;

  /** What to show: kinds (none — all), days (both included, by Kyiv), recipients (parts of an address or account numbers). */
  public record Filter(List<MailKind> kinds, LocalDate from, LocalDate to, List<String> who, int page) {}

  public Map<String, Object> find(Filter filter) {
    schema.ensure();
    return tx.execute((status) -> {
      Page<MailEntry> found = journal.findAll(where(filter), PageRequest.of(Math.max(0, filter.page() - 1), PAGE, Sort.by(Sort.Direction.DESC, CREATED_AT, MailFields.ID)));
      List<Map<String, Object>> rows = found.getContent().stream().map((m) -> Json.map(
          MailFields.ID, m.getId(),
          MailFields.ADDRESS, m.getAddress(),
          MailFields.PARENT_ID, m.getParentId(),
          MailFields.DIRECTION, m.getDirection(),
          MailFields.KIND, m.getKind(),
          MailFields.SUBJECT, m.getSubject(),
          MailFields.STATUS, m.getStatus(),
          MailFields.ERROR, m.getError(),
          MailFields.READ_AT, Json.iso(m.getReadAt()),
          MailFields.CREATED_AT, Json.iso(m.getCreatedAt()))).toList();
      return Json.map(MailFields.ROWS, rows, MailFields.TOTAL, found.getTotalElements(), Fields.PAGE, filter.page(), MailFields.PAGE_SIZE, PAGE, MailFields.UNREAD, journal.unread());
    });
  }

  private static Specification<MailEntry> where(Filter filter) {
    return (entry, query, cb) -> {
      List<Predicate> all = new ArrayList<>();
      if (!filter.kinds().isEmpty()) all.add(entry.get(MailFields.KIND).in(filter.kinds().stream().map(MailKind::wire).toList()));
      if (filter.from() != null) all.add(cb.greaterThanOrEqualTo(entry.<Instant>get(CREATED_AT), filter.from().atStartOfDay(Availability.OPENING_ZONE).toInstant()));
      if (filter.to() != null) all.add(cb.lessThan(entry.<Instant>get(CREATED_AT), filter.to().plusDays(1).atStartOfDay(Availability.OPENING_ZONE).toInstant()));
      List<Predicate> anyone = new ArrayList<>();
      for (String who : filter.who()) {
        String number = who.startsWith("#") ? who.substring(1) : who;
        if (number.matches("\\d{1,9}")) anyone.add(cb.equal(entry.get(MailFields.PARENT_ID), Integer.valueOf(number)));
        else anyone.add(cb.like(entry.get(MailFields.ADDRESS), ANY + who.toLowerCase(Locale.ROOT).replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + ANY, ESCAPE));
      }
      if (!anyone.isEmpty()) all.add(cb.or(anyone.toArray(Predicate[]::new)));
      return cb.and(all.toArray(Predicate[]::new));
    };
  }
}
