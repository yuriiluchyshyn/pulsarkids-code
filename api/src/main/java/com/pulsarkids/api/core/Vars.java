package com.pulsarkids.api.core;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** The names of the environment variables the service reads (`Env`). `game/.env.example` explains each for a developer. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Vars {
  /** The admin panel's shared key, at least 8 characters. */
  public static final String ADMIN_KEY = "ADMIN_KEY";
  /** Root domains whose pages may call the API with a session or the admin key. */
  public static final String CORS_ORIGINS = "CORS_ORIGINS";
  /** PostgreSQL, as its host hands the address out: postgres://user:password@host/db?sslmode=require. */
  public static final String DATABASE_URL = "DATABASE_URL";
  /** Connections an instance may hold (5). */
  public static final String DB_POOL_MAX = "DB_POOL_MAX";
  /** A developer's file of variables to read instead of .env.local. */
  public static final String ENV_FILE = "ENV_FILE";
  /** The sender of our mail, on a domain verified in Resend. */
  public static final String FEEDBACK_FROM = "FEEDBACK_FROM";
  /** The owner's mailbox, where letters from the site are forwarded. */
  public static final String FEEDBACK_TO = "FEEDBACK_TO";
  /** Google Analytics 4: the web stream's measurement id (G-…). With GA_API_SECRET the game's events are forwarded there (`POST /api/events`); without them they are dropped. */
  public static final String GA_MEASUREMENT_ID = "GA_MEASUREMENT_ID";
  /** Google Analytics 4: a Measurement Protocol API secret of that stream (Admin → Data streams → the stream → Measurement Protocol API secrets). */
  public static final String GA_API_SECRET = "GA_API_SECRET";
  /** Another address for Google Analytics' Measurement Protocol (tests; its debug address checks a payload). */
  public static final String GA_ENDPOINT = "GA_ENDPOINT";
  /** Meta Conversions API: the pixel that hears a new parent account (`CompleteRegistration`). With META_CAPI_TOKEN the API tells Meta; without them nothing is sent. */
  public static final String META_PIXEL_ID = "META_PIXEL_ID";
  /** Meta Conversions API: the access token made in Events Manager → the pixel → Settings → Conversions API. */
  public static final String META_CAPI_TOKEN = "META_CAPI_TOKEN";
  /** Another address for the Conversions API (tests). */
  public static final String META_CAPI_ENDPOINT = "META_CAPI_ENDPOINT";
  /** A country-level .mmdb file (DB-IP «IP to Country Lite») — the visitor's country where no edge sends it. */
  public static final String GEOIP_DB = "GEOIP_DB";
  /** Another address for Google Speech (tests). */
  public static final String GOOGLE_TTS_ENDPOINT = "GOOGLE_TTS_ENDPOINT";
  /** Another address for Google Speech-to-Text (tests). */
  public static final String GOOGLE_STT_ENDPOINT = "GOOGLE_STT_ENDPOINT";
  /** How long a session lasts: 30d (the default), 12h, 3600. */
  public static final String JWT_EXPIRES_IN = "JWT_EXPIRES_IN";
  /** Signs sessions and the tickets of letters and visits; by default also the key stored secrets are encrypted with. */
  public static final String JWT_SECRET = "JWT_SECRET";
  /** The language the owner reads forwarded letters in (uk). */
  public static final String OWNER_LANG = "OWNER_LANG";
  /** `on` — the mail module's scheduler hands the outbox to Resend and makes the weekly digests; anything else — letters only wait (dev, tests). */
  public static final String MAIL_SENDING = "MAIL_SENDING";
  /** How many letters of the outbox may leave in 24 hours (100 — Resend's free plan a day). */
  public static final String MAIL_DAILY_LIMIT = "MAIL_DAILY_LIMIT";
  /** The sender of letters to families (digests, news, invoices, answers): `Pulsar Kids <hello@pulsarkids.com>` when unset. */
  public static final String MAIL_FROM = "MAIL_FROM";
  /** The signing secret (`whsec_…`) of the Resend webhook that tells of received letters (`email.received`). */
  public static final String RESEND_INBOUND_SECRET = "RESEND_INBOUND_SECRET";
  /** Another address for Resend's received letters (tests). */
  public static final String RESEND_RECEIVING_ENDPOINT = "RESEND_RECEIVING_ENDPOINT";
  /** Where a forwarded letter says the owner answers. */
  public static final String PARENTS_URL = "PARENTS_URL";
  /** `true` forces TLS to the database. */
  public static final String PGSSL = "PGSSL";
  /** `true` accepts a certificate that cannot be checked. */
  public static final String PGSSL_INSECURE = "PGSSL_INSECURE";
  /** The port to listen on. */
  public static final String PORT = "PORT";
  /** Brevo's key (restricted: transactional email, contacts, events, webhooks, account read): `core/Brevo`. */
  public static final String BREVO_API_KEY = "BREVO_API_KEY";
  /** `on` — families are kept as Brevo contacts and the demo letter goes through Brevo; anything else — Brevo is not asked. */
  public static final String BREVO_SYNC = "BREVO_SYNC";
  /** Another address for Brevo's API (tests). */
  public static final String BREVO_ENDPOINT = "BREVO_ENDPOINT";
  /** The secret Brevo's webhook carries (`?token=`): without it the webhook is refused. */
  public static final String BREVO_WEBHOOK_TOKEN = "BREVO_WEBHOOK_TOKEN";
  /** Resend's key: without it no letter is mailed. */
  public static final String RESEND_API_KEY = "RESEND_API_KEY";
  /** Resend's key with full access: only the admin's «Шаблони» use it, to read the letters' templates. */
  public static final String RESEND_ADMIN_KEY = "RESEND_ADMIN_KEY";
  /** Another address for Resend's templates (tests). */
  public static final String RESEND_TEMPLATES_ENDPOINT = "RESEND_TEMPLATES_ENDPOINT";
  /** Another address for Resend (tests). */
  public static final String RESEND_ENDPOINT = "RESEND_ENDPOINT";
  /** Encrypts stored Google keys; never changes once keys are saved. */
  public static final String SECRETS_KEY = "SECRETS_KEY";
  /** A fine-grained GitHub token of the repository («Actions: read and write» only): lets a save of what is offered order the public site built anew (`SiteBuild`). Without it the site waits for its nightly build. */
  public static final String SITE_BUILD_TOKEN = "SITE_BUILD_TOKEN";
  /** The repository the site is built from: owner/name. */
  public static final String SITE_BUILD_REPO = "SITE_BUILD_REPO";
  /** Which environment this API serves, for the build it orders: prod (the default) or dev. */
  public static final String SITE_BUILD_ENV = "SITE_BUILD_ENV";
  /** The branch GitHub reads the build's workflow from (main). */
  public static final String SITE_BUILD_REF = "SITE_BUILD_REF";
  /** Stripe's secret (or restricted) key — sk_test_/rk_test_ in the sandbox, sk_live_/rk_live_ in production. Without it billing is off. */
  public static final String STRIPE_SECRET_KEY = "STRIPE_SECRET_KEY";
  /** Stripe's publishable key (pk_test_/pk_live_) — handed to the page that shows Checkout. `VITE_STRIPE_PUBLISHABLE_KEY` is read when it is not set. */
  public static final String STRIPE_PUBLISHABLE_KEY = "STRIPE_PUBLISHABLE_KEY";
  public static final String VITE_STRIPE_PUBLISHABLE_KEY = "VITE_STRIPE_PUBLISHABLE_KEY";
  /** The signing secret of the Stripe webhook endpoint (whsec_…) — without it `POST /api/billing/webhook` refuses every event. */
  public static final String STRIPE_WEBHOOK_SECRET = "STRIPE_WEBHOOK_SECRET";
  /** Production's set (`/admin/settings` → «Продакшн»): the live secret key (sk_live_/rk_live_), its publishable key and its webhook's secret. The three above are the sandbox's. */
  public static final String STRIPE_LIVE_SECRET_KEY = "STRIPE_LIVE_SECRET_KEY";
  public static final String STRIPE_LIVE_PUBLISHABLE_KEY = "STRIPE_LIVE_PUBLISHABLE_KEY";
  public static final String STRIPE_LIVE_WEBHOOK_SECRET = "STRIPE_LIVE_WEBHOOK_SECRET";
  /** Set by systemd for every service it runs: the API is on the server, not a developer's machine. */
  public static final String INVOCATION_ID = "INVOCATION_ID";
  /** Auth0's client id — the same public value the game is built with. */
  public static final String VITE_AUTH0_CLIENT_ID = "VITE_AUTH0_CLIENT_ID";
  /** Auth0's domain — the same public value the game is built with. */
  public static final String VITE_AUTH0_DOMAIN = "VITE_AUTH0_DOMAIN";
  /**
   * Auth0's Management API, used only to delete a parent's Auth0 user with the account (`Auth0Users`): the tenant's
   * own `*.auth0.com` domain (the Management API does not answer on a custom domain), and a machine-to-machine
   * application granted `read:users` + `delete:users` (`scripts/auth0/mgmt-app.sh`). Without them the Auth0 user stays.
   */
  public static final String AUTH0_MGMT_DOMAIN = "AUTH0_MGMT_DOMAIN";
  public static final String AUTH0_MGMT_CLIENT_ID = "AUTH0_MGMT_CLIENT_ID";
  public static final String AUTH0_MGMT_CLIENT_SECRET = "AUTH0_MGMT_CLIENT_SECRET";
}
