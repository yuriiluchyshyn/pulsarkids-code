package com.pulsarkids.api.mail.web;

import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.service.MailTemplatesService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The letters' templates as Resend keeps them, for the owner (`x-admin-key`):
 *
 *   GET /api/admin/mail-templates          → { templates: [{ id, name, alias, kind, lang, status, updatedAt, publishedAt }] }
 *   GET /api/admin/mail-templates?id=…     → { id, …, subject, html, text, variables }
 *
 * 503 `templates_not_configured` — the server has no `RESEND_ADMIN_KEY`; 502 `templates_unreachable` — Resend refused.
 */
@RestController
@RequiredArgsConstructor
public class AdminMailTemplatesController extends ApiController {
  private final MailTemplatesService templates;
  private final HttpServletRequest request;

  @GetMapping(MailRoutes.ADMIN_TEMPLATES)
  public ResponseEntity<Object> templates(@RequestParam(name = MailFields.ID, required = false) String id) {
    Requests.requireAdmin(request);
    if (id == null || id.isBlank()) return ok(MailFields.TEMPLATES, templates.all());
    return ok(templates.one(id.strip()));
  }
}
