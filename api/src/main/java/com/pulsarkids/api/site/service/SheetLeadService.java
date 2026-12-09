package com.pulsarkids.api.site.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.account.Emails;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.RateWindow;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.service.BrevoSync;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.core.brevo.Brevo;
import com.pulsarkids.api.service.schema.SchemaService;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/**
 * The addresses parents leave on the site to print the worksheets (`website/src/scripts/sheet-gate.ts`). They live
 * only in Brevo (`BrevoSync.sheetLead`: the list «Аркуші», and «Новини» unless the visitor ticked «no news»); Brevo out
 * of reach is an error in the log, and the visitor prints all the same. A robot's hidden field or too many from one
 * address in an hour keeps nothing, and the answer looks the same.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SheetLeadService {
  private static final int PER_HOUR = 10;
  private static final long HOUR_MS = 3_600_000;

  private final RateWindow window = new RateWindow(PER_HOUR, HOUR_MS);
  /** Where the addresses were kept before they moved to Brevo; gone once they are there. */
  private static final String OLD_TABLE = "wk_sheet_leads";

  private final BrevoSync brevo;
  private final SchemaService schema;
  private final JdbcTemplate db;

  /** Hands an address to Brevo; refuses one that is not an address. */
  public void leave(JsonNode body, String clientIp, String country) {
    String email = Json.text(Json.at(body, Fields.EMAIL));
    if (!Emails.isValid(email)) throw new HttpError(ApiError.INVALID_EMAIL);
    String trap = Json.text(Json.at(body, Fields.TRAP));
    if (trap != null && !trap.isBlank()) return;
    if (!window.allow(clientIp, System.currentTimeMillis())) return;

    Lang said = Wire.of(Lang.class, Json.at(body, Fields.LANG));
    Lang lang = Digest.langOf(said == null ? null : said.wire(), country);
    JsonNode news = Json.at(body, Fields.NEWS);
    try {
      brevo.sheetLead(Emails.normalise(email), lang, news.isMissingNode() || news.isNull() || news.asBoolean(true));
    } catch (RuntimeException err) {
      log.error("[sheets] the address for the worksheets is not kept in Brevo: {}", err.getMessage());
    }
  }

  /**
   * The addresses our database kept before the list moved to Brevo: each joins «Аркуші» only (they were promised new
   * worksheets, not the news; a family keeps its own choices), then the table is dropped. Brevo off or a refusal —
   * nothing is dropped, the next run tries again. Returns how many moved.
   */
  public int moveOld() {
    if (!Brevo.on()) return 0;
    schema.ensure();
    if (!Boolean.TRUE.equals(db.queryForObject("SELECT to_regclass('" + OLD_TABLE + "') IS NOT NULL", Boolean.class))) return 0;
    List<Map<String, Object>> rows = db.queryForList("SELECT email, lang FROM " + OLD_TABLE);
    for (Map<String, Object> row : rows) {
      String email = (String) row.get(Fields.EMAIL);
      if (!Emails.isValid(email)) continue;
      brevo.sheetLead(Emails.normalise(email), Digest.langOf((String) row.get(Fields.LANG), null), false);
    }
    db.execute("DROP TABLE " + OLD_TABLE);
    log.info("[sheets] {} old addresses moved to Brevo «Аркуші»; {} dropped", rows.size(), OLD_TABLE);
    return rows.size();
  }
}
