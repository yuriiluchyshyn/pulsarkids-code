package com.pulsarkids.api.mail.web.admin;

import com.pulsarkids.api.common.aop.AdminOnly;
import com.pulsarkids.api.http.ApiController;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.MailRoutes;
import com.pulsarkids.api.mail.service.brevo.MailTemplatesService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The letters' templates as Brevo keeps them, for the owner (`x-admin-key`):
 *
 *   GET /api/admin/mail-templates          → { templates: [{ id, name, alias, kind, lang, status, updatedAt, publishedAt }] }
 *   GET /api/admin/mail-templates?id=…     → { id, …, subject, html, text, variables }
 *
 * 503 `templates_not_configured` — the server has no `BREVO_API_KEY`; 502 `templates_unreachable` — Brevo refused.
 */
@AdminOnly
@RestController
@RequiredArgsConstructor
public class AdminMailTemplatesController extends ApiController {
  private final MailTemplatesService templates;

  @GetMapping(MailRoutes.ADMIN_TEMPLATES)
  public ResponseEntity<Object> templates(@RequestParam(name = MailFields.ID, required = false) String id) {
    if (id == null || id.isBlank()) return ok(MailFields.TEMPLATES, templates.all());
    return ok(templates.one(id.strip()));
  }
}
