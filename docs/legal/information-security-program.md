# Information security program for children's data (COPPA, 16 CFR § 312.8(b))

**Draft — in force once adopted by the operator.** Adopted on: ____ · by: ____ · next review: ____ (at least once a year).

Proportionate to a one-person operator and to the data held: no card data, no photos, no location, no stored voice.

## 1. Coordinator

Coordinator of the program: the operator of Pulsar Kids, hello@pulsarkids.com.

## 2. Safeguards in place

| Area | Safeguard | Where |
|---|---|---|
| Transport | HTTPS only, HSTS two years | `scripts/aws/Caddyfile` |
| Database | PostgreSQL listens on localhost only; a role of its own for each environment | `docs/architecture/environment.md` |
| Parents' sign-in | Auth0; no password reaches Pulsar Kids; sign out on all devices | `code-guide/sync-and-auth.md` |
| Access to a child's data | A session of the family only; a child's session cannot delete, pay or change the account | `ApiTest` |
| Admin area | One shared key, compared in constant time | `http/Requests.java` |
| Third-party keys | AES-256-GCM, key derived by scrypt | `core/Secrets.java` |
| Payments | Cards are typed into Stripe's window and never reach Pulsar Kids | `billing.md` |
| Voice | A parent's permission checked by the server on every request; nothing written | `SpeechController` |
| Child-directed pages | No third-party scripts, pixels or fonts | `code-guide/analytics.md` |
| Site log | Written without IP address, query and cookies; 30 days | `Caddyfile` |
| Backups | Nightly, encrypted (AES-256, PBKDF2), 14 days | `docs/architecture/backups.md` |
| Development | Tests and architecture rules; secrets outside the repository; production database changed only with the owner's approval | `CLAUDE.md` |

## 3. Risks known on 2026-12-01

| Risk | Level | Measure | Done |
|---|---|---|---|
| Child's PIN in plain text | High | Salted hash (Argon2id keyed with a server secret, `core/Pins`) | ☑ in code, goes live with the next deploy |
| No limit on PIN attempts; nicknames can be guessed | High | 5 wrong codes per child, 20 per address, then 15 minutes (`ChildLoginService`) | ☑ in code |
| A child with no PIN signs in by the nickname alone | High | Sign-in by nickname only with a PIN | ☑ in code |
| A child's session receives the whole family's save (siblings' profiles and PINs) | High | Return only the child's own profile to a child's session; it saves only its own game | ☑ in code |
| One shared admin key, no second factor, no log of who saw what | Medium | Sign-in of the owner through Auth0 with a second factor | ☐ |
| `pulsar_dev` holds copied production data | Medium | Invented data | ☐ |
| Single server | Medium | Restore drill twice a year | ☐ |
| Encryption of the server's disk not confirmed | Medium | Check the EBS volume | ☐ |

## 4. Assessment, testing, review

- Risks are assessed at least once a year and whenever a new kind of data, service or provider appears.
- Every deploy runs the automated tests. Twice a year: a restore of a backup, a review of who has access (AWS, GitHub, Google, Auth0, Stripe, Resend, Brevo, ImprovMX, Meta), two-factor sign-in confirmed on each.
- The result of each review is written below.

## 5. Providers

Before a provider receives children's data: its written assurance of confidentiality and security is obtained and kept (data processing agreement), and the privacy policy names it. Table of agreements — to be filled in by the operator:

| Provider | Children's data it receives | Agreement on file (date) |
|---|---|---|
| Amazon Web Services | all (hosting) | ☐ |
| Google Cloud (speech) | texts; a recording, with permission | ☐ |
| Google (Drive, Analytics) | encrypted backup; statistics without identity | ☐ |
| GitHub | the database in transit during the backup | ☐ |
| Resend | weekly report (child's name, totals) | ☐ |
| Brevo | none about a child (address, language, plan, dates, «has played») | ✅ 2026-12-07 — DPA = Appendix 3 of Brevo's Terms of Use, accepted with the account |
| Auth0, Stripe, ImprovMX, Meta | none about a child | ☐ |

## 6. Incident

1. Contain: revoke keys, sign everyone out, close the access.
2. Write down: when, what data, how many families, which countries.
3. Within 72 hours of becoming aware — the supervisory authority (UODO) unless a risk is unlikely (GDPR art. 33); families without undue delay when the risk is high (art. 34); US states and Quebec by their own law — ask counsel.
4. Correct and add to section 3.

## 7. Record of reviews

| Date | Who | What was found | What changed |
|---|---|---|---|
