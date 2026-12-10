# Children's data retention policy (COPPA, 16 CFR § 312.10)

**Draft — in force once adopted by the operator.** Adopted on: ____ · by: ____ · next review: ____ (at least once a year).

Pulsar Kids keeps a child's personal information only as long as reasonably necessary for the purpose it was collected for, never indefinitely, and deletes it so that it cannot be recovered from the live service. The summary for parents is in the privacy policy, sections 3 and 7.

## What, why, how long

| Information | Purpose and business need | Deleted | How |
|---|---|---|---|
| Profile: name or nickname, sign-in nickname, PIN, gender, year and month of birth, theme, settings | Sign-in; tasks for the age; grammar of the texts | With the profile or the account | Parent in the cabinet, or on request; `wk_children` and what cascades from it |
| Play data: progress, rewards, goals, play time, journals, task quality, touches of locked games | Progress on every device; screen-time limits; showing the parent how it goes | With the profile or the account | Cascade from `wk_children` |
| Facts of the games told since the last weekly report (numbers from our list; only where the plan has the report and it is on) | Retelling one or two to the parent | When the next weekly report is made; with the profile or the account | `wk_child_facts`, emptied by `DigestService`; cascade from `wk_children` |
| Voice recording and the words recognised | Reading aloud: telling which syllable was read differently | At once, when the answer is given | Memory of one request only; never written to the database, a file or a log |
| A friend's first name in an invitation (optional) | Showing the child whom the gift waits for | With the inviting account | Cascade from `wk_parents` |
| Weekly report as sent (child's name and the story of the week: totals, what was learned, what to repeat, facts) | Proof of what was sent; answering a parent | 24 months, or with the account | `wk_mail_log`; `wk_mail_outbox` — 90 days |
| Random device identifier (quick access, server-side statistics) | Not offering the icon twice; counting screens without identifying | Server row: with the account. Google Analytics: 14 months, as a keyed hash | Cascade; property setting |
| Backups | Recovering the service | 14 days (the newest copy is always kept) | `db-backup.yml`, encrypted, Google Drive |

## Deletion on request

A parent deletes a profile or the account in the cabinet, or writes to hello@pulsarkids.com; a request is carried out within 30 days. Deleting the account also cancels the subscription and deletes the Stripe customer and the Auth0 user (`docs/architecture/account-erasure.md`). Invoices stay at Stripe as tax law requires; they hold no child's data.

## Open — to be decided before adoption

1. **Inactive accounts.** Deleted after a fixed period: 24 months without opening, a letter at least 30 days before (`inactive-accounts.feature`) — built; switch it on in the admin area («Налаштування» → «Розсилка» → «Неактивні акаунти»). Until it is on, this policy does not meet the ban on indefinite retention.
2. **The development database** (`pulsar_dev`) began as a copy of production: a deletion there does not follow. Empty it or fill it with invented data.
3. **The old database at Neon (USA)**, left after the move of 2026-10-26: confirm it is deleted.
4. **A dump on the server**, `/var/backups/pulsar/before-old-billing-drop-2026-11-26*`: delete.
5. **Invitations mailed before 2026-12-02** still hold friends' addresses: deleted by `schema.sql` with the next deploy.
6. **Sounds of texts** (`wk_tts_cache`) have no period; a family goal or a friend's first name may be among them. Proposed: 12 months.
7. Columns `wk_children.password` and `wk_children.email` are not asked for by the game: empty and drop.
