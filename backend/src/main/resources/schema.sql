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
-- Every paid invoice of a subscription, as Stripe sent it (`invoice.paid`), and whether its letter went.
-- Kept as long as tax law asks (5 years in Poland) — the privacy policy says so.
CREATE TABLE IF NOT EXISTS wk_billing_invoices (
  stripe_invoice_id  TEXT PRIMARY KEY,
  stripe_customer_id TEXT,
  email              TEXT,
  number             TEXT,
  amount_paid        BIGINT NOT NULL,
  currency           TEXT NOT NULL,
  hosted_url         TEXT,
  pdf_url            TEXT,
  lang               TEXT,
  mailed_at          TIMESTAMPTZ,
  mail_error         TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
DELETE FROM wk_billing_invoices WHERE created_at < now() - INTERVAL '6 years';

-- The plan of each account (billing spec §6.2): chosen free, paid through Stripe (synced from its webhooks),
-- or Family as a gift — from the admin panel or a promotion code of a coupon that is free for ever.
CREATE TABLE IF NOT EXISTS wk_billing_accounts (
  parent_id              INTEGER PRIMARY KEY REFERENCES wk_parents(id) ON DELETE CASCADE,
  plan                   TEXT,
  stripe_customer_id     TEXT,
  stripe_subscription_id TEXT,
  status                 TEXT,
  plan_id                TEXT,
  period                 TEXT,
  region                 TEXT,
  children               INTEGER,
  trial_end              TIMESTAMPTZ,
  period_end             TIMESTAMPTZ,
  cancel_at_period_end   BOOLEAN NOT NULL DEFAULT FALSE,
  gift                   TEXT,
  gift_code              TEXT,
  chosen_at              TIMESTAMPTZ,
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wk_billing_accounts_subscription ON wk_billing_accounts (stripe_subscription_id);
-- A gift of an offer is held to the offer's number of children (NULL — any) and, for a coupon of some months, to a date.
ALTER TABLE wk_billing_accounts ADD COLUMN IF NOT EXISTS gift_children INTEGER;
ALTER TABLE wk_billing_accounts ADD COLUMN IF NOT EXISTS gift_until TIMESTAMPTZ;
-- The owner's offers (/admin/offers): how a Stripe promotion code is taken from a link — whether a 100 % code still
-- asks for a card, and how many children it gives.
CREATE TABLE IF NOT EXISTS wk_offers (
  promotion_code_id TEXT PRIMARY KEY,
  mode              TEXT NOT NULL DEFAULT 'test',
  code              TEXT NOT NULL,
  full_discount     BOOLEAN NOT NULL DEFAULT FALSE,
  card_required     BOOLEAN NOT NULL DEFAULT FALSE,
  children          INTEGER,
  period            TEXT,
  note              TEXT NOT NULL DEFAULT '',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS wk_offers_mode_code ON wk_offers (mode, lower(code));
-- Stripe's two sides share nothing (customers, subscriptions, promotion codes), so an account has a plan on each:
-- the sandbox's (`test` — every row made before the switch) and real money's (`live`).
ALTER TABLE wk_billing_accounts ADD COLUMN IF NOT EXISTS mode TEXT NOT NULL DEFAULT 'test';
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.key_column_usage
    WHERE table_name = 'wk_billing_accounts' AND constraint_name = 'wk_billing_accounts_pkey' AND column_name = 'mode'
  ) THEN
    ALTER TABLE wk_billing_accounts DROP CONSTRAINT IF EXISTS wk_billing_accounts_pkey;
    ALTER TABLE wk_billing_accounts ADD PRIMARY KEY (parent_id, mode);
  END IF;
END $$;
ALTER TABLE wk_billing_invoices ADD COLUMN IF NOT EXISTS mode TEXT NOT NULL DEFAULT 'test';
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

-- The mail module (`mail/`, Docs/architecture/emails.md): what a parent agreed to receive, the outbox every
-- letter of ours waits in until the dispatcher hands it to Resend, and the weekly digest's bookkeeping.
-- Both switches are on by default — for accounts made before them too (owner's decision 2026-11-20).
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS digest_emails BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS marketing_emails BOOLEAN NOT NULL DEFAULT TRUE;
-- The parent's IANA time zone (`Europe/Kyiv`), told by the browser; NULL — not known yet (the digest assumes Europe/Warsaw).
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS time_zone TEXT;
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

-- «Подарунки друзів» (referral/, Docs/architecture/referrals.md): three gifts on every planet of a child's world, each
-- opened when a family the parents invited signs up and makes a child's profile. One row per invitation; a new one for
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

-- Promo codes and partners' links (/admin/promocodes, Docs/architecture/promo-codes.md): the owner's own codes,
-- apart from Stripe's. A lifetime VIP code makes the account's Family a gift for ever (`gift = 'vip:<code id>'`
-- on both sides of Stripe); the other kinds are remembered for attribution and may name a Stripe promotion code
-- (`offer_code`) the link hands on to the paywall.
CREATE TABLE IF NOT EXISTS wk_promo_codes (
  id               SERIAL PRIMARY KEY,
  code             TEXT NOT NULL,
  audience         TEXT NOT NULL,
  reward           TEXT NOT NULL,
  discount_percent INTEGER,
  trial_days       INTEGER,
  offer_code       TEXT,
  max_uses         INTEGER,
  used_count       INTEGER NOT NULL DEFAULT 0,
  note             TEXT NOT NULL DEFAULT '',
  active           BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at       TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS wk_promo_codes_code ON wk_promo_codes (upper(code));
CREATE TABLE IF NOT EXISTS wk_promo_redemptions (
  promo_id    INTEGER NOT NULL REFERENCES wk_promo_codes(id) ON DELETE RESTRICT,
  parent_id   INTEGER NOT NULL REFERENCES wk_parents(id) ON DELETE CASCADE,
  context     TEXT NOT NULL,
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (promo_id, parent_id)
);
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS lifetime_vip BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS vip_promo_id INTEGER REFERENCES wk_promo_codes(id) ON DELETE SET NULL;
ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS promo_id INTEGER REFERENCES wk_promo_codes(id) ON DELETE SET NULL;

DELETE FROM wk_visits WHERE created_at < now() - INTERVAL '24 months';
DELETE FROM wk_feedback WHERE created_at < now() - INTERVAL '24 months';
DELETE FROM wk_sheet_leads WHERE created_at < now() - INTERVAL '24 months';
DELETE FROM wk_mail_outbox WHERE created_at < now() - INTERVAL '90 days';
DELETE FROM wk_mail_log WHERE created_at < now() - INTERVAL '24 months';
