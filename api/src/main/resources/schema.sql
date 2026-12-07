DROP TABLE IF EXISTS game_states;
DROP TABLE IF EXISTS users;

CREATE TABLE IF NOT EXISTS wk_parents (
  id              SERIAL PRIMARY KEY,
  email           TEXT UNIQUE NOT NULL,
  active_child_id TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS wk_children (
  id          TEXT PRIMARY KEY,
  parent_id   INTEGER NOT NULL REFERENCES wk_parents(id) ON DELETE CASCADE,
  sort_index  INTEGER NOT NULL DEFAULT 0,
  name        TEXT NOT NULL DEFAULT 'Друже',
  nickname    TEXT UNIQUE,
  email       TEXT,
  pin         TEXT NOT NULL DEFAULT '',
  password    TEXT NOT NULL DEFAULT '',
  gender      TEXT NOT NULL DEFAULT 'girl',
  birth_year  INTEGER,
  birth_month INTEGER,
  theme_id    TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wk_children_parent_idx ON wk_children(parent_id);
-- theme_id is NULL until the child picks a world (neutral galaxy default).
ALTER TABLE wk_children ALTER COLUMN theme_id DROP NOT NULL;
ALTER TABLE wk_children ALTER COLUMN theme_id DROP DEFAULT;

CREATE TABLE IF NOT EXISTS wk_child_settings (
  child_id             TEXT PRIMARY KEY REFERENCES wk_children(id) ON DELETE CASCADE,
  sound_on             BOOLEAN NOT NULL DEFAULT true,
  voice_on             BOOLEAN NOT NULL DEFAULT true,
  show_text            BOOLEAN NOT NULL DEFAULT true,
  companion_speed      TEXT NOT NULL DEFAULT 'medium',
  celebration          TEXT NOT NULL DEFAULT 'balloons',
  game_mode            TEXT NOT NULL DEFAULT 'dynamic_task_extension',
  min_tasks_per_level  INTEGER NOT NULL DEFAULT 10,
  choices_grid_size    INTEGER NOT NULL DEFAULT 9,
  voice                JSONB NOT NULL DEFAULT '{}'::jsonb,
  session_duration_min INTEGER NOT NULL DEFAULT 15,
  cooldown_min         INTEGER NOT NULL DEFAULT 45,
  max_daily_min        INTEGER NOT NULL DEFAULT 60
);

CREATE TABLE IF NOT EXISTS wk_child_stats (
  child_id        TEXT PRIMARY KEY REFERENCES wk_children(id) ON DELETE CASCADE,
  artifacts       INTEGER NOT NULL DEFAULT 0,
  tasks_completed INTEGER NOT NULL DEFAULT 0,
  hints_surfaced  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS wk_child_progress (
  child_id  TEXT NOT NULL REFERENCES wk_children(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  sub_id    TEXT NOT NULL,
  step      INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (child_id, module_id, sub_id)
);

CREATE TABLE IF NOT EXISTS wk_child_treasures (
  child_id     TEXT NOT NULL REFERENCES wk_children(id) ON DELETE CASCADE,
  treasure_key TEXT NOT NULL,
  PRIMARY KEY (child_id, treasure_key)
);

CREATE TABLE IF NOT EXISTS wk_milestones (
  child_id     TEXT NOT NULL REFERENCES wk_children(id) ON DELETE CASCADE,
  milestone_id TEXT NOT NULL,
  amount       INTEGER NOT NULL DEFAULT 1,
  reward       TEXT NOT NULL DEFAULT '',
  sort_index   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (child_id, milestone_id)
);

CREATE TABLE IF NOT EXISTS wk_screen_time (
  child_id              TEXT PRIMARY KEY REFERENCES wk_children(id) ON DELETE CASCADE,
  day_key               TEXT,
  minutes_used_today    DOUBLE PRECISION NOT NULL DEFAULT 0,
  session_started_at    BIGINT,
  cooldown_until        BIGINT,
  last_session_ended_at BIGINT
);
-- Server-authoritative play time (PRD v4.0 §2.2).
ALTER TABLE wk_screen_time ADD COLUMN IF NOT EXISTS session_elapsed_ms BIGINT NOT NULL DEFAULT 0;
ALTER TABLE wk_screen_time ADD COLUMN IF NOT EXISTS last_heartbeat_at BIGINT;
-- When the account's game or cabinet last loaded or saved its state — what the admin page calls «online» (`Activity`).
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ;
-- One account per MAILBOX: email_key is the canonical form of the address
-- (see emailKey in email.js — Gmail dots / +tags / googlemail collapse).
-- Backfill is collision-proof: if two old rows share a mailbox, only the
-- oldest gets the key (the other keeps NULL and shows up in the admin as
-- a duplicate to remove) so the unique index can always be built.
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS email_key TEXT;
WITH keyed AS (
  SELECT id,
         CASE WHEN split_part(lower(trim(email)), '@', 2) IN ('gmail.com', 'googlemail.com')
              THEN replace(split_part(split_part(lower(trim(email)), '@', 1), '+', 1), '.', '') || '@gmail.com'
              ELSE lower(trim(email)) END AS key
    FROM wk_parents WHERE email_key IS NULL
), ranked AS (
  SELECT id, key, row_number() OVER (PARTITION BY key ORDER BY id) AS rn FROM keyed
)
UPDATE wk_parents p SET email_key = r.key
  FROM ranked r
 WHERE p.id = r.id AND r.rn = 1
   AND NOT EXISTS (SELECT 1 FROM wk_parents o WHERE o.email_key = r.key);
CREATE UNIQUE INDEX IF NOT EXISTS wk_parents_email_key_idx ON wk_parents (email_key);

-- Natural voice via Google Cloud TTS. The admin keeps a set of API keys;
-- each is either GLOBAL (serves every account) or assigned to chosen
-- accounts. An account's own key wins over the global one, and any
-- account can be switched off individually.
CREATE TABLE IF NOT EXISTS wk_tts_keys (
  id            SERIAL PRIMARY KEY,
  label         TEXT NOT NULL DEFAULT '',
  encrypted_key TEXT NOT NULL,
  voice         TEXT,
  is_global     BOOLEAN NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS tts_key_id INTEGER REFERENCES wk_tts_keys(id) ON DELETE SET NULL;
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS tts_off BOOLEAN NOT NULL DEFAULT false;
-- An account the owner switched off: nobody signs in to it — neither the parent
-- nor its children — and its save is neither read nor written. Nothing is deleted.
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS disabled BOOLEAN NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS wk_tts_cache (
  hash       TEXT PRIMARY KEY,
  voice      TEXT NOT NULL,
  audio      TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Tap-to-hear speaker buttons next to text (PRD v4.0 §2.4).
ALTER TABLE wk_child_settings ADD COLUMN IF NOT EXISTS tts_buttons BOOLEAN NOT NULL DEFAULT true;
-- The short fact told after a right answer, and the money the shop game counts in.
ALTER TABLE wk_child_settings ADD COLUMN IF NOT EXISTS fun_facts BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE wk_child_settings ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'UAH';
-- Languages (src/core/lang). NULL — not chosen: the app offers the one of the visitor's country.
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS lang TEXT;
ALTER TABLE wk_child_settings ADD COLUMN IF NOT EXISTS game_lang TEXT;
-- The parent picked the money themselves; NULL — a save from before the flag (the client decides).
ALTER TABLE wk_child_settings ADD COLUMN IF NOT EXISTS currency_chosen BOOLEAN;
ALTER TABLE wk_child_settings ADD COLUMN IF NOT EXISTS voice_lang TEXT;
-- Games the parent has put away for this child: ["<moduleId>:<subId>", …].
ALTER TABLE wk_child_settings ADD COLUMN IF NOT EXISTS hidden_games JSONB NOT NULL DEFAULT '[]'::jsonb;
-- Letters from the public site («Написати нам»). The text stays here;
-- photos and videos are only forwarded by email: they wait in
-- wk_feedback_parts (base64 pieces) until the letter has left.
CREATE TABLE IF NOT EXISTS wk_feedback (
  id         SERIAL PRIMARY KEY,
  kind       TEXT NOT NULL,
  message    TEXT NOT NULL,
  email      TEXT NOT NULL DEFAULT '',
  files      JSONB NOT NULL DEFAULT '[]',
  status     TEXT NOT NULL DEFAULT 'new',
  closed     BOOLEAN NOT NULL DEFAULT false,
  mailed_at  TIMESTAMPTZ,
  mail_error TEXT,
  ip_hash    TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS wk_feedback_parts (
  feedback_id INTEGER NOT NULL REFERENCES wk_feedback(id) ON DELETE CASCADE,
  file_no     INTEGER NOT NULL,
  part_no     INTEGER NOT NULL,
  data        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (feedback_id, file_no, part_no)
);
CREATE TABLE IF NOT EXISTS wk_feedback_replies (
  id          SERIAL PRIMARY KEY,
  feedback_id INTEGER NOT NULL REFERENCES wk_feedback(id) ON DELETE CASCADE,
  body        TEXT NOT NULL,
  mailed      BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Where a new account came from: the utm_* labels of the link that
-- brought the parent (see source.js). NULL = registered without one.
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS signup_source TEXT;
-- The country the parent signed up from (GeoIp, ISO 3166-1 alpha-2): what a child's country is until chosen.
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS country TEXT;
-- The child's country, chosen by the parent (ISO alpha-2); NULL — the parent's. The games make its waters, rivers… come sooner.
ALTER TABLE wk_child_settings ADD COLUMN IF NOT EXISTS country TEXT;
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS signup_medium TEXT;
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS signup_campaign TEXT;
-- The owner's own links and the visits by them (see marketing.js).
-- A visit keeps its link's code, not a reference: deleting a link
-- leaves what it brought in the statistics.
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS signup_link TEXT;
CREATE TABLE IF NOT EXISTS wk_links (
  id         SERIAL PRIMARY KEY,
  code       TEXT NOT NULL UNIQUE,
  name       TEXT NOT NULL,
  mode       TEXT NOT NULL,
  note       TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS wk_visits (
  id         BIGSERIAL PRIMARY KEY,
  link_code  TEXT,
  mode       TEXT NOT NULL,
  via        TEXT NOT NULL DEFAULT 'link',
  country    TEXT,
  lang       TEXT,
  device     TEXT,
  referrer   TEXT,
  visitor    TEXT NOT NULL DEFAULT '',
  expired_at TIMESTAMPTZ,
  cta_at     TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wk_visits_created_at ON wk_visits (created_at DESC);
-- Settings of the whole product, set in the admin panel (one row each).
CREATE TABLE IF NOT EXISTS wk_settings (
  key        TEXT PRIMARY KEY,
  value      JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- The language a letter was written in: its sender is answered in it.
ALTER TABLE wk_feedback ADD COLUMN IF NOT EXISTS lang TEXT;
-- The game a trial was opened in — a game's page on the site leads straight into it.
ALTER TABLE wk_visits ADD COLUMN IF NOT EXISTS game TEXT;
-- A parent's address left on the site to print the worksheets (`/api/site/leads`): one row per mailbox.
CREATE TABLE IF NOT EXISTS wk_sheet_leads (
  id         BIGSERIAL PRIMARY KEY,
  email      TEXT NOT NULL,
  email_key  TEXT NOT NULL UNIQUE,
  lang       TEXT,
  country    TEXT,
  page       TEXT,
  source     TEXT,
  link_code  TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wk_sheet_leads_created_at ON wk_sheet_leads (created_at DESC);
-- What is kept only for a while — the privacy policy on the site promises it:
-- arrivals and the letters from the site (with their replies), two years.
-- How many times the parent signed in: the plan is asked for from the second sign-in on.
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS logins INTEGER NOT NULL DEFAULT 0;

-- Quick access (an icon on a home screen), per device: a child plays on several devices, and an icon
-- added on one is not on the others. child_id is NULL for the parents' cabinet.
CREATE TABLE IF NOT EXISTS wk_quick_access (
  id         BIGSERIAL PRIMARY KEY,
  parent_id  INTEGER NOT NULL REFERENCES wk_parents(id) ON DELETE CASCADE,
  child_id   TEXT REFERENCES wk_children(id) ON DELETE CASCADE,
  audience   TEXT NOT NULL,
  device_id  TEXT NOT NULL,
  choice     TEXT NOT NULL,
  device     TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS wk_quick_access_device ON wk_quick_access (parent_id, audience, device_id, COALESCE(child_id, ''));
-- What a child noted in the journal games (the Observation galaxy: the weather each morning), by game and day:
-- {"observation:weather": {"2026-11-05": {"at": "…", "answers": {…}}}}. Cleaned and capped by core/Journal.
CREATE TABLE IF NOT EXISTS wk_child_journal (
  child_id   TEXT PRIMARY KEY REFERENCES wk_children(id) ON DELETE CASCADE,
  journals   JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- The mail module (`mail/`, docs/architecture/emails.md): what a parent agreed to receive, the outbox every
-- letter of ours waits in until the dispatcher hands it to Resend, and the weekly digest's bookkeeping.
-- Both switches are on by default — for accounts made before them too (owner's decision 2026-11-20).
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS digest_emails BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS marketing_emails BOOLEAN NOT NULL DEFAULT TRUE;
-- Tips for parents and special offers: a switch of their own, apart from the news (2026-11-25).
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS offer_emails BOOLEAN NOT NULL DEFAULT TRUE;
-- The parent's IANA time zone (`Europe/Kyiv`), told by the browser; NULL — not known yet (the digest assumes Europe/Warsaw).
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS time_zone TEXT;
-- «Більше не показувати» of the first child's wizard (the cabinet's window after a sign-in with no child).
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS child_wizard_off BOOLEAN NOT NULL DEFAULT FALSE;
-- «Більше не показувати ці пропозиції» in the window of plans that opens by itself (plan-offer.feature).
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS plan_offer_off BOOLEAN NOT NULL DEFAULT FALSE;
-- The engagement programme (engagement-letters.feature): the parents' «yes» to tips and offers, and the owner's start and stop.
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS offer_consent_at TIMESTAMPTZ;
-- Why that consent counts: `signup` (the sign-up's «don't want letters» left unticked) or `answer` (ConsentBasis).
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS offer_consent_basis TEXT;
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS funnel_started_at TIMESTAMPTZ;
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS funnel_stopped_at TIMESTAMPTZ;
CREATE TABLE IF NOT EXISTS wk_mail_outbox (
  id              BIGSERIAL PRIMARY KEY,
  kind            TEXT NOT NULL,
  parent_id       INTEGER REFERENCES wk_parents(id) ON DELETE CASCADE,
  to_email        TEXT NOT NULL,
  lang            TEXT NOT NULL,
  subject         TEXT NOT NULL,
  body_text       TEXT NOT NULL,
  body_html       TEXT,
  unsubscribe_url TEXT,
  status          TEXT NOT NULL DEFAULT 'pending',
  attempts        INTEGER NOT NULL DEFAULT 0,
  last_error      TEXT,
  due_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_at         TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS wk_mail_outbox_due ON wk_mail_outbox (status, due_at);
-- What a child had when the last digest was made: the next one tells what was done since.
CREATE TABLE IF NOT EXISTS wk_digest_base (
  child_id        TEXT PRIMARY KEY REFERENCES wk_children(id) ON DELETE CASCADE,
  taken_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  tasks_completed INTEGER NOT NULL DEFAULT 0,
  artifacts       INTEGER NOT NULL DEFAULT 0,
  steps           JSONB NOT NULL DEFAULT '{}'::jsonb
);
-- One digest a week per account: the week is the ISO week in the parent's time zone (`2026-W47`).
CREATE TABLE IF NOT EXISTS wk_digest_log (
  parent_id INTEGER NOT NULL REFERENCES wk_parents(id) ON DELETE CASCADE,
  week_key  TEXT NOT NULL,
  sent_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (parent_id, week_key)
);

-- Every letter of ours and every letter to hello@ (Resend Inbound): the admin's «Пошта», one conversation per address.
-- `direction` out | in, `kind` — MailKind, `address` — the other side (lower case), `ours` — our address.
CREATE TABLE IF NOT EXISTS wk_mail_log (
  id          BIGSERIAL PRIMARY KEY,
  direction   TEXT NOT NULL,
  kind        TEXT NOT NULL,
  address     TEXT NOT NULL,
  ours        TEXT,
  parent_id   INTEGER REFERENCES wk_parents(id) ON DELETE SET NULL,
  subject     TEXT NOT NULL DEFAULT '',
  body_text   TEXT,
  body_html   TEXT,
  attachments JSONB,
  resend_id   TEXT,
  status      TEXT NOT NULL,
  error       TEXT,
  read_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wk_mail_log_address ON wk_mail_log (address, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS wk_mail_log_received ON wk_mail_log (resend_id) WHERE direction = 'in';

-- «Подарунки друзів» (referral/, docs/architecture/referrals.md): three gifts on every planet of a child's world, each
-- opened when a family the parents invited signs up. One row per invitation; a new one for
-- the same gift expires the one before (`superseded_by_id`). Statuses: sent → clicked → completed → claimed | expired.
CREATE TABLE IF NOT EXISTS wk_referrals (
  id                SERIAL PRIMARY KEY,
  token             TEXT NOT NULL UNIQUE,
  inviter_parent_id INTEGER NOT NULL REFERENCES wk_parents(id) ON DELETE CASCADE,
  inviter_child_id  TEXT NOT NULL REFERENCES wk_children(id) ON DELETE CASCADE,
  reward_type       TEXT NOT NULL DEFAULT 'planet_landmark_unlock',
  planet            INTEGER NOT NULL,
  slot              INTEGER NOT NULL CHECK (slot BETWEEN 1 AND 3),
  recipient_name    TEXT,
  recipient_email   TEXT,
  channel           TEXT NOT NULL,
  locale            TEXT NOT NULL,
  status            TEXT NOT NULL DEFAULT 'sent',
  expired_at        TIMESTAMPTZ,
  superseded_by_id  INTEGER REFERENCES wk_referrals(id) ON DELETE SET NULL,
  invited_parent_id INTEGER REFERENCES wk_parents(id) ON DELETE SET NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  clicked_at        TIMESTAMPTZ,
  completed_at      TIMESTAMPTZ,
  claimed_at        TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS wk_referrals_slot ON wk_referrals (inviter_child_id, planet, slot, status);
CREATE INDEX IF NOT EXISTS wk_referrals_invited ON wk_referrals (invited_parent_id);
-- Addresses that asked never to get our letters again (an invited family that is not a client): checked before sending.
CREATE TABLE IF NOT EXISTS wk_mail_suppressed (
  address    TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);



-- 2026-11-24: nothing of plans and payments is kept here — promo codes, offers, gifts, invoices, consents, Stripe's
-- events: it is all Stripe's (`SubscriptionService`). The one thing left is the account's Stripe customer on each
-- side. An older database hands its customers over first; its tables are then put aside (below).
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS stripe_customer_test TEXT;
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS stripe_customer_live TEXT;
DO $$
BEGIN
  IF to_regclass('wk_billing_accounts') IS NOT NULL THEN
    UPDATE wk_parents p SET stripe_customer_test = b.stripe_customer_id FROM wk_billing_accounts b
      WHERE b.parent_id = p.id AND b.mode = 'test' AND b.stripe_customer_id IS NOT NULL AND p.stripe_customer_test IS NULL;
    UPDATE wk_parents p SET stripe_customer_live = b.stripe_customer_id FROM wk_billing_accounts b
      WHERE b.parent_id = p.id AND b.mode = 'live' AND b.stripe_customer_id IS NOT NULL AND p.stripe_customer_live IS NULL;
  END IF;
END $$;
-- 2026-11-26 (the owner: «everything old that is not needed — delete»): the old tables of plans and payments and the
-- old columns of wk_parents are gone — dropped from production by hand after a check that none of it was missing from
-- Stripe (a dump of them is kept on the server: /var/backups/pulsar/before-old-billing-drop-2026-11-26*). Here they are
-- dropped wherever they are left (a developer's database), under either name they had.
ALTER TABLE wk_parents DROP COLUMN IF EXISTS signup_offer;
DROP TABLE IF EXISTS wk_billing_accounts, wk_billing_invoices, wk_billing_consents, wk_billing_events, wk_offers,
  wk_promo_redemptions, wk_promo_codes, old_wk_billing_accounts, old_wk_billing_invoices, old_wk_billing_consents,
  old_wk_billing_events, old_wk_offers, old_wk_promo_redemptions, old_wk_promo_codes CASCADE;
ALTER TABLE wk_parents DROP COLUMN IF EXISTS promo_id, DROP COLUMN IF EXISTS lifetime_vip, DROP COLUMN IF EXISTS vip_promo_id,
  DROP COLUMN IF EXISTS lifetime_free, DROP COLUMN IF EXISTS lifetime_promo_id;
CREATE INDEX IF NOT EXISTS wk_parents_stripe_customer_test ON wk_parents (stripe_customer_test);
CREATE INDEX IF NOT EXISTS wk_parents_stripe_customer_live ON wk_parents (stripe_customer_live);

DELETE FROM wk_visits WHERE created_at < now() - INTERVAL '24 months';
DELETE FROM wk_feedback WHERE created_at < now() - INTERVAL '24 months';
DELETE FROM wk_sheet_leads WHERE created_at < now() - INTERVAL '24 months';
-- The letters about changes stay: they are the proof that the families were told (`wk_notice_recipients`).
DELETE FROM wk_mail_outbox WHERE created_at < now() - INTERVAL '90 days' AND kind <> 'notice';
DELETE FROM wk_mail_log WHERE created_at < now() - INTERVAL '24 months';
-- The version of the family's save: every save of the cabinet (and of a game older than the save's kinds) adds one.
-- The cabinet names the version it loaded; one made from an older copy (another cabinet saved since) is refused whole
-- with 409 `state_conflict`. A game's save (`scope: game`) neither names nor moves it (26.11.2026).
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS state_version BIGINT NOT NULL DEFAULT 0;
-- One game of a child at a time (docs/specs/features/one-game-session.feature): the browser tab that holds a child's
-- game, and when it last said it is still there. Silent for a minute — the game is free for another device.
CREATE TABLE IF NOT EXISTS wk_game_locks (
  child_id   TEXT PRIMARY KEY REFERENCES wk_children(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  seen_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- «Вийти на всіх пристроях»: a session token issued before this moment is no longer taken. NULL — never.
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS sessions_from TIMESTAMPTZ;
-- «Вийти на всіх пристроях» of one child (2026-11-27): that child's tokens issued before this are not taken.
ALTER TABLE wk_children ADD COLUMN IF NOT EXISTS sessions_from TIMESTAMPTZ;

-- What each plan opens in the game (docs/specs/features/plans-configurator.feature): `plan_id` is the `tier` of its
-- product in Stripe; names, texts and prices are Stripe's, a column here is a right.
CREATE TABLE IF NOT EXISTS wk_plans (
  plan_id           TEXT PRIMARY KEY,
  children_included INTEGER NOT NULL,
  daily_minutes     INTEGER,
  on_site           BOOLEAN NOT NULL,
  on_paywall        BOOLEAN NOT NULL,
  time_control      BOOLEAN NOT NULL,
  family_goals      BOOLEAN NOT NULL,
  progress          BOOLEAN NOT NULL,
  custom_themes     BOOLEAN NOT NULL,
  start_level       BOOLEAN NOT NULL,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO wk_plans (plan_id, children_included, daily_minutes, on_site, on_paywall, time_control, family_goals, progress, custom_themes, start_level) VALUES
  ('free', 1, 15, false, false, false, false, false, false, false),
  ('basic', 1, 15, true, true, false, false, false, false, false),
  ('family', 3, NULL, true, true, true, true, true, true, true),
  ('max', 3, NULL, false, false, true, true, true, true, true)
ON CONFLICT (plan_id) DO NOTHING;
-- The owner's choice of a game in a plan; a game with no row stands as the catalogue says (`games.json`).
CREATE TABLE IF NOT EXISTS wk_plan_games (
  plan_id TEXT NOT NULL REFERENCES wk_plans(plan_id),
  game_id TEXT NOT NULL,
  is_open BOOLEAN NOT NULL,
  PRIMARY KEY (plan_id, game_id)
);
-- Touches of a game closed in the plan (docs/specs/features/locked-games.feature): the parents' evening letter.
CREATE TABLE IF NOT EXISTS wk_blurred_game_interest (
  child_id         TEXT NOT NULL REFERENCES wk_children(id) ON DELETE CASCADE,
  game_id          TEXT NOT NULL,
  click_count      INTEGER NOT NULL DEFAULT 0,
  first_clicked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_clicked_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  notified_at      TIMESTAMPTZ,
  PRIMARY KEY (child_id, game_id)
);
-- How a child's tasks went, by game and ISO week (docs/specs/features/mistake-analytics.feature).
CREATE TABLE IF NOT EXISTS wk_task_quality (
  child_id        TEXT NOT NULL REFERENCES wk_children(id) ON DELETE CASCADE,
  game_id         TEXT NOT NULL,
  week_key        TEXT NOT NULL,
  at_once         INTEGER NOT NULL DEFAULT 0,
  first_mistakes  INTEGER NOT NULL DEFAULT 0,
  repeat_mistakes INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (child_id, game_id, week_key)
);
-- The facts of the games told to a child since the last weekly letter, which retells one or two; gone once it is made.
CREATE TABLE IF NOT EXISTS wk_child_facts (
  child_id TEXT NOT NULL REFERENCES wk_children(id) ON DELETE CASCADE,
  fact_id  TEXT NOT NULL,
  game_id  TEXT NOT NULL,
  told_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (child_id, fact_id)
);
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS blurred_game_emails BOOLEAN NOT NULL DEFAULT TRUE;
-- Who was told of a change of the terms, a price or the privacy policy, and who read it (mail/service/NoticeService).
CREATE TABLE IF NOT EXISTS wk_notice_recipients (
  notice_id TEXT NOT NULL,
  parent_id INTEGER NOT NULL REFERENCES wk_parents(id) ON DELETE CASCADE,
  letter_id BIGINT,
  read_at   TIMESTAMPTZ,
  PRIMARY KEY (notice_id, parent_id)
);
-- A child's PIN, hashed (core/Pins); `SchemaService` moves there what is still in `pin` and empties it.
ALTER TABLE wk_children ADD COLUMN IF NOT EXISTS pin_hash TEXT;
-- Friends' addresses of the invitations once sent by email (none is since 2026-12-02): not kept.
UPDATE wk_referrals SET recipient_email = NULL WHERE recipient_email IS NOT NULL;
DELETE FROM wk_mail_outbox WHERE kind = 'referral';
DELETE FROM wk_mail_log WHERE kind = 'referral';
-- What a family answered to a letter's question (mail/service/MailAnswers): one answer a letter, the last one given.
CREATE TABLE IF NOT EXISTS wk_mail_answers (
  parent_id   INTEGER NOT NULL REFERENCES wk_parents(id) ON DELETE CASCADE,
  letter      TEXT NOT NULL,
  answer      TEXT NOT NULL,
  comment     TEXT,
  answered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (parent_id, letter)
);

-- 2026-12-05 (the owner's yes): a demo account by email alone (docs/specs/features/email-demo-access.feature). NULL —
-- the address is not confirmed yet (a demo begun on the site); confirmed by signing in through Auth0. Every account
-- made before is confirmed from its creation — once: the block runs only while the column is missing.
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'wk_parents'
      AND column_name = 'confirmed_at') THEN
    ALTER TABLE wk_parents
      ADD COLUMN confirmed_at TIMESTAMPTZ;
    UPDATE wk_parents
      SET confirmed_at = created_at;
  END IF;
END $$;
