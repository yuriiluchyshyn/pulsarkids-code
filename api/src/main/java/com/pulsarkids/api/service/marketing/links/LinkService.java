package com.pulsarkids.api.service.marketing.links;

import com.pulsarkids.api.model.marketing.MarketingFields;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.marketing.Marketing;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.marketing.Link;
import com.pulsarkids.api.data.marketing.LinkRepository;
import com.pulsarkids.api.data.marketing.Visit;
import com.pulsarkids.api.data.marketing.VisitRepository;
import com.pulsarkids.api.model.Device;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.marketing.VisitEvent;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The owner's marketing links and the visits that came by them. */
@Service
@RequiredArgsConstructor
public class LinkService {
  private final LinkRepository links;
  private final VisitRepository visits;
  private final ParentRepository parents;

  /**
   * Every link, newest first, with what it has brought: arrivals, different
   * visitors, trial games played to the end, «create an account» presses and
   * the accounts created by it.
   */
  @Transactional(readOnly = true)
  public List<Map<String, Object>> listLinks() {
    Map<String, VisitRepository.LinkStats> stats = new HashMap<>();
    for (VisitRepository.LinkStats row : visits.statsByLink()) stats.put(row.getLinkCode(), row);
    Map<String, Long> accounts = new HashMap<>();
    for (Object[] row : parents.countBySignupLink()) accounts.put((String) row[0], (Long) row[1]);

    List<Map<String, Object>> out = new ArrayList<>();
    for (Link link : links.findAllByOrderByCreatedAtDesc()) {
      VisitRepository.LinkStats s = stats.get(link.getCode());
      out.add(Json.map(
          Fields.ID, link.getId(),
          Fields.CODE, link.getCode(),
          Fields.NAME, link.getName(),
          Fields.MODE, link.getMode(),
          Fields.NOTE, link.getNote(),
          Fields.CREATED_AT, Json.iso(link.getCreatedAt()),
          Fields.VISITS, s == null ? 0 : s.getVisits(),
          MarketingFields.VISITORS, s == null ? 0 : s.getVisitors(),
          MarketingFields.DEMOS, s == null ? 0 : s.getDemos(),
          MarketingFields.EXPIRED, s == null ? 0 : s.getExpired(),
          MarketingFields.CTA, s == null ? 0 : s.getCta(),
          Fields.ACCOUNTS, accounts.getOrDefault(link.getCode(), 0L),
          MarketingFields.LAST_VISIT_AT, s == null ? null : Json.iso(s.getLastVisitAt())));
    }
    return out;
  }

  /** Is there a link with this code? */
  @Transactional(readOnly = true)
  public boolean linkExists(String code) {
    return links.existsByCode(code);
  }

  /** False when the code is already taken. */
  @Transactional
  public boolean createLink(Marketing.Link link) {
    return links.insertIfFree(link.code(), link.name(), link.mode().wire(), link.note()) > 0;
  }

  /** A link's name and note may change; its code and mode are what was handed out. */
  @Transactional
  public boolean renameLink(int id, String name, String note) {
    return links.rename(id, name, note) > 0;
  }

  /** The visits it brought stay in the statistics under its code. */
  @Transactional
  public boolean deleteLink(int id) {
    return links.remove(id) > 0;
  }

  /** How many arrivals this visitor has had counted within the last hour. */
  @Transactional(readOnly = true)
  public int countRecentVisits(String visitor) {
    return visits.countByVisitorAndCreatedAtAfter(visitor, Instant.now().minus(Duration.ofHours(1)));
  }

  /** Count an arrival; returns its id. */
  @Transactional
  public long recordVisit(Marketing.Visit arrival, String country, Device device, String visitor) {
    Visit visit = new Visit();
    visit.setLinkCode(arrival.link());
    visit.setMode(arrival.mode().wire());
    visit.setVia(arrival.via().wire());
    visit.setCountry(country);
    visit.setLang(arrival.lang());
    visit.setDevice(device == null ? null : device.wire());
    visit.setReferrer(arrival.referrer());
    visit.setGame(arrival.game());
    visit.setVisitor(visitor);
    return visits.save(visit).getId();
  }

  /** What became of a trial game: its time ran out (`expired`) or «create an account» was pressed (`cta`). Kept once. */
  @Transactional
  public void markVisit(long id, VisitEvent event) {
    if (event == VisitEvent.CTA) visits.markCta(id, Instant.now());
    else visits.markExpired(id, Instant.now());
  }

  /** Arrivals of the last `days` days (0 — all of them), newest first, at most `limit`. */
  @Transactional(readOnly = true)
  public List<Map<String, Object>> listVisits(int days, int limit) {
    Map<String, String> names = new HashMap<>();
    for (Link link : links.findAll()) names.put(link.getCode(), link.getName());
    List<Visit> rows = days == 0
        ? visits.findNewest(PageRequest.of(0, limit))
        : visits.findSince(Instant.now().minus(Duration.ofDays(days)), PageRequest.of(0, limit));

    List<Map<String, Object>> out = new ArrayList<>();
    for (Visit row : rows) {
      out.add(Json.map(
          Fields.ID, row.getId(),
          Fields.LINK, row.getLinkCode(),
          MarketingFields.LINK_NAME, row.getLinkCode() == null ? null : names.get(row.getLinkCode()),
          Fields.MODE, row.getMode(),
          MarketingFields.VIA, row.getVia(),
          Fields.COUNTRY, row.getCountry(),
          Fields.LANG, row.getLang(),
          Fields.DEVICE, row.getDevice(),
          MarketingFields.REFERRER, row.getReferrer(),
          Fields.GAME, row.getGame(),
          // Only to tell visitors apart in the browser — a short piece of the hash.
          MarketingFields.VISITOR, row.getVisitor().length() > 10 ? row.getVisitor().substring(0, 10) : row.getVisitor(),
          MarketingFields.EXPIRED_AT, Json.iso(row.getExpiredAt()),
          MarketingFields.CTA_AT, Json.iso(row.getCtaAt()),
          Fields.CREATED_AT, Json.iso(row.getCreatedAt())));
    }
    return out;
  }
}
