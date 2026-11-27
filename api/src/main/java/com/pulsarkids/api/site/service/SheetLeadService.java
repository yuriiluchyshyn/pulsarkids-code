package com.pulsarkids.api.site.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.Emails;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Marketing;
import com.pulsarkids.api.core.RateWindow;
import com.pulsarkids.api.core.Source;
import com.pulsarkids.api.data.entity.SheetLead;
import com.pulsarkids.api.data.repo.SheetLeadRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.SchemaService;
import com.pulsarkids.api.model.HttpError;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * The addresses parents leave on the site to print the worksheets (`website/src/scripts/sheet-gate.ts`).
 * Kept once per mailbox (`Emails.key`), with where they were left; a robot's hidden field or too many
 * from one address in an hour keeps nothing, and the answer looks the same.
 */
@Service
@RequiredArgsConstructor
public class SheetLeadService {
  private static final int PER_HOUR = 10;
  private static final long HOUR_MS = 3_600_000;
  private static final int MAX_PAGE = 120;
  private static final Pattern PAGE = Pattern.compile("^/[a-z0-9/_-]{0," + (MAX_PAGE - 1) + "}$");

  private final RateWindow window = new RateWindow(PER_HOUR, HOUR_MS);
  private final SheetLeadRepository leads;
  private final SchemaService schema;

  private static String page(JsonNode value) {
    String text = Json.text(value);
    return text != null && PAGE.matcher(text.strip()).matches() ? text.strip() : null;
  }

  /** Keeps an address; refuses one that is not an address. */
  public void leave(JsonNode body, String clientIp, String country) {
    String email = Json.text(Json.at(body, Fields.EMAIL));
    if (!Emails.isValid(email)) throw new HttpError(ApiError.INVALID_EMAIL);
    String trap = Json.text(Json.at(body, Fields.TRAP));
    if (trap != null && !trap.isBlank()) return;
    if (!window.allow(clientIp, System.currentTimeMillis())) return;

    Lang lang = Wire.of(Lang.class, Json.at(body, Fields.LANG));
    Source source = Source.clean(Json.at(body, Fields.SOURCE));
    String link = Marketing.cleanCode(Json.text(Json.at(body, Fields.LINK)));
    schema.ensure();
    leads.insertIfAbsent(Emails.normalise(email), Emails.key(email), lang == null ? null : lang.wire(), country,
        page(Json.at(body, Fields.PAGE)), source == null ? null : source.source(), link);
  }

  /** The owner's list, newest first. */
  public List<Map<String, Object>> list() {
    schema.ensure();
    return leads.findTop5000ByOrderByCreatedAtDesc().stream().map(SheetLeadService::row).toList();
  }

  private static Map<String, Object> row(SheetLead lead) {
    return Json.map(Fields.ID, lead.getId(), Fields.EMAIL, lead.getEmail(), Fields.LANG, lead.getLang(),
        Fields.COUNTRY, lead.getCountry(), Fields.PAGE, lead.getPage(), Fields.SOURCE, lead.getSource(),
        Fields.LINK, lead.getLinkCode(), Fields.CREATED_AT, lead.getCreatedAt());
  }
}
