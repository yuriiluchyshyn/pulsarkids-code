package com.pulsarkids.api.mail.web;

import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.model.EngagementStep;
import com.pulsarkids.api.mail.service.MailAnswers;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The answers to the letters' questions, for the owner (`x-admin-key`):
 *   GET /api/admin/mail-answers?letter=&lang=&country=&from=&to=&page=1
 *     → { letters: [{ letter, sent, answered, counts }], countries, rows, total, page, pageSize }
 */
@RestController
@RequiredArgsConstructor
public class AdminMailAnswersController extends ApiController {
  private final MailAnswers answers;
  private final HttpServletRequest request;

  private static LocalDate day(String text) {
    if (text == null || text.isBlank()) return null;
    try {
      return LocalDate.parse(text.strip());
    } catch (DateTimeParseException err) {
      throw new HttpError(ApiError.INVALID_REQUEST);
    }
  }

  private static String given(String text) {
    return text == null || text.isBlank() ? null : text.strip();
  }

  @GetMapping(MailRoutes.ADMIN_ANSWERS)
  public ResponseEntity<Object> all(@RequestParam(name = MailFields.LETTER, required = false) String letter, @RequestParam(name = MailFields.LANG, required = false) String lang,
      @RequestParam(name = Fields.COUNTRY, required = false) String country, @RequestParam(name = MailFields.FROM, required = false) String from,
      @RequestParam(name = MailFields.TO_DAY, required = false) String to, @RequestParam(name = Fields.PAGE, defaultValue = "1") int page) {
    Requests.requireAdmin(request);
    return ok(answers.all(new MailAnswers.Filter(Wire.of(EngagementStep.class, letter), Wire.of(Lang.class, lang), given(country), day(from), day(to), page)));
  }
}
