#!/usr/bin/env node
/**
 * Builds the Auth0 email templates of Pulsar Kids (the confirmation link, the
 * password reset, the sign-in code) in three languages — Liquid that picks the
 * words by the parent's language — and writes `dist/<template>.json`, the
 * bodies `PATCH email-templates/<template>` takes. Uploaded by ../emails.sh.
 *
 * Also the letter of the one-time code by email (`passwordless_email` → `dist/connections/email.json`): a demo account
 * is confirmed or entered again with six digits, no password (`docs/architecture/demo-access.md`). It is no email
 * template of the tenant but part of the Passwordless connection `email` (`options.email`), put up by ../emails.sh.
 *
 * Which language: `user.user_metadata.lang` (the language of the last sign-in,
 * saved by the Action ../actions/remember-lang.js), else the request's
 * (`request_language` in the tenant's templates, `request.language` — from `ui_locales` — in the Passwordless
 * letter; not filled for every email), else Ukrainian. Russian and
 * Belarusian browsers read Ukrainian; any other language not ours reads English.
 *
 * The words are words.json (`after` begins with its own space, or with none
 * before a full stop); the layout is below. A text with `"` in it would
 * break Liquid — use typographic quotes.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const WORDS = JSON.parse(readFileSync(join(HERE, 'words.json'), 'utf8'));
const LANGS = ['uk', 'en', 'pl'];
const FROM = 'Pulsar Kids <hello@pulsarkids.com>';
const LOGO = 'https://pulsarkids.com/apple-touch-icon.png';
// Where Auth0's «email confirmed» page sends the parent is NOT set here: a template's
// `resultUrl` (Redirect To) is refused on this tenant (403 — Auth0 keeps it for Enterprise
// tenants made after 5 May 2026). Its button goes to the application's Login URI instead,
// `https://pulsarkids.com/parents/parent-login?verified=1` (Auth0 dashboard → Applications →
// Pulsar Kids Parents → Application Login URI; `VERIFIED_PARAM` in game/src/pages/auth/Auth0Login.tsx).

/** Sets `lang` to uk / en / pl. */
const PICK_LANG =
  '{%- assign lang = user.user_metadata.lang | default: request.language | default: request_language | default: "uk" | downcase | slice: 0, 2 -%}' +
  '{%- case lang -%}{%- when "pl" -%}{%- assign lang = "pl" -%}{%- when "en" -%}{%- assign lang = "en" -%}' +
  '{%- when "uk", "ru", "be" -%}{%- assign lang = "uk" -%}{%- else -%}{%- assign lang = "en" -%}{%- endcase -%}';

/**
 * `link` — Auth0's `url` with the language in it. The page that link opens on
 * auth.pulsarkids.com («email confirmed», «set a new password») is no sign-in
 * of ours, so nothing else tells Auth0 the language and it would follow the
 * browser: a parent who signed up in English read «Адресу перевірено». Auth0's
 * `url` ends with `#`, so `ui_locales` goes before it.
 */
const LINK =
  '{%- assign link_parts = url | split: "#" -%}{%- assign link = link_parts[0] | append: "&ui_locales=" | append: lang -%}';

/** `{% assign t_<key> = "…" %}` for every word of the template, per language. */
function assigns(words) {
  const branch = (lang) =>
    Object.entries(words)
      .filter(([key]) => key !== 'subject')
      .map(([key, texts]) => {
        const text = texts[lang];
        if (text.includes('"')) throw new Error(`a straight quote in ${key}.${lang}`);
        return `{%- assign t_${key} = "${text}" -%}`;
      })
      .join('');
  return `{%- if lang == "en" -%}${branch('en')}{%- elsif lang == "pl" -%}${branch('pl')}{%- else -%}${branch('uk')}{%- endif -%}`;
}

const subjectOf = (texts) =>
  `${PICK_LANG}{%- if lang == "en" -%}${texts.en}{%- elsif lang == "pl" -%}${texts.pl}{%- else -%}${texts.uk}{%- endif -%}`;

const FONT = 'font-family:Arial,Helvetica,sans-serif;';

const button = `<tr><td align="center" style="padding:22px 28px 8px;">
<a href="{{ link }}" style="display:inline-block;padding:16px 34px;border-radius:999px;background:#5fc8f0;color:#0b1026;${FONT}font-size:17px;font-weight:bold;text-decoration:none;">{{ t_button }}</a>
</td></tr>`;

const linkNote = `<tr><td align="center" style="padding:14px 28px 30px;${FONT}font-size:13px;line-height:1.5;color:#8088b3;">{{ t_note }}<br><br>{{ t_copy }}<br><a href="{{ link }}" style="color:#35d6e8;word-break:break-all;">{{ link }}</a></td></tr>`;

const withEmail = `<tr><td align="center" style="padding:12px 28px 4px;${FONT}font-size:16px;line-height:1.5;color:#aab2db;">{{ t_before }} <b style="color:#e8ecff;">{{ user.email }}</b>{{ t_after }}</td></tr>`;

const codeBody = `<tr><td align="center" style="padding:12px 28px 4px;${FONT}font-size:16px;line-height:1.5;color:#aab2db;">{{ t_lead }}</td></tr>
<tr><td align="center" style="padding:18px 28px 8px;">
<div style="display:inline-block;padding:14px 28px;border-radius:16px;background:#0f1530;border:2px solid #3a3676;font-family:'Courier New',Courier,monospace;font-size:34px;font-weight:bold;letter-spacing:8px;color:#5fc8f0;">{{ code }}</div>
</td></tr>
<tr><td align="center" style="padding:14px 28px 30px;${FONT}font-size:13px;line-height:1.5;color:#8088b3;">{{ t_note }}</td></tr>`;

const BODIES = {
  verify_email: `${withEmail}\n${button}\n${linkNote}`,
  reset_email: `${withEmail}\n${button}\n${linkNote}`,
  mfa_oob_code: codeBody,
  passwordless_email: codeBody,
};
/** Not the tenant's email templates: the letter of the Passwordless connection `email` (`options.email`). */
const CONNECTION_LETTERS = { passwordless_email: 'email' };
/** The code of the Passwordless letter: six digits, ten minutes. */
const OTP = { length: 6, time_step: 600 };

function page(template) {
  const words = { ...WORDS[template], ...WORDS.common };
  for (const [key, texts] of Object.entries(words))
    for (const lang of LANGS) if (!texts[lang]) throw new Error(`${template}: ${key}.${lang} is missing`);
  return `${PICK_LANG}${LINK}${assigns(words)}<!DOCTYPE html>
<html lang="{{ lang }}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{{ t_title }}</title></head>
<body style="margin:0;padding:0;background:#0b1026;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b1026;padding:32px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#18213f;border:1px solid #3a3676;border-radius:24px;">
<tr><td align="center" style="padding:32px 28px 8px;">
<img src="${LOGO}" width="72" height="72" alt="Pulsar Kids" style="border-radius:18px;display:block;">
<h1 style="margin:18px 0 0;${FONT}font-size:24px;line-height:1.25;color:#e8ecff;">{{ t_title }}</h1>
</td></tr>
${BODIES[template]}
</table>
<p style="margin:18px 0 0;${FONT}font-size:12px;color:#6b739c;">Pulsar Kids · <a href="{{ t_site }}" style="color:#6b739c;">pulsarkids.com</a> · hello@pulsarkids.com</p>
</td></tr>
</table>
</body>
</html>
`;
}

mkdirSync(join(HERE, 'dist', 'connections'), { recursive: true });
for (const template of Object.keys(BODIES)) {
  const connection = CONNECTION_LETTERS[template];
  if (connection) {
    const email = { syntax: 'liquid', from: FROM, subject: subjectOf(WORDS[template].subject), body: page(template) };
    writeFileSync(join(HERE, 'dist', 'connections', `${connection}.json`), `${JSON.stringify({ email, totp: OTP }, null, 2)}\n`);
    console.log(`✓  dist/connections/${connection}.json`);
    continue;
  }
  const body = { template, enabled: true, syntax: 'liquid', from: FROM, subject: subjectOf(WORDS[template].subject), body: page(template) };
  writeFileSync(join(HERE, 'dist', `${template}.json`), `${JSON.stringify(body, null, 2)}\n`);
  console.log(`✓  dist/${template}.json`);
}
