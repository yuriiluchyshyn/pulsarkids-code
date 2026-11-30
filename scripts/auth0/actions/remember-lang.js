/**
 * Remembers the language a parent signs in (or signs up) in as
 * `user_metadata.lang` — what the email templates read (scripts/auth0/emails/),
 * so the confirmation link, a password reset and a code arrive in the
 * language of the login page, not always in Ukrainian.
 *
 * The language is `ui_locales` of the way to Auth0, which the game sets from the
 * login page's language (`auth0Locale` in game/src/pages/auth/Auth0Login.tsx).
 * It is read from `event.transaction`: pre-user-registration has no `request.query`
 * (only post-login does), and reading it there sent the confirmation in the browser's
 * language. Without it — the locale Auth0 chose for its form, else the browser's — and
 * such a guess never replaces a language already kept.
 * Bound to two triggers by scripts/auth0/emails.sh:
 *   pre-user-registration — before the first email (the confirmation) is sent;
 *   post-login            — a later change of language follows the parent; the ID token carries
 *                           the language as a claim, which the API gives a new account.
 */
const LANGS = ['uk', 'en', 'pl'];

/** The first of our languages among tags («uk», «en-US,pl;q=0.9», or a list of them), or null. */
function pick(...values) {
  const tags = values
    .flat()
    .filter((value) => typeof value === 'string')
    .join(' ')
    .split(/[\s,]+/)
    .map((tag) => tag.toLowerCase().split(/[-_;]/)[0]);
  return tags.find((code) => LANGS.includes(code)) || null;
}

/** The language the parent's login page was in. */
function chosen(event) {
  const { transaction, request } = event;
  return pick(transaction && transaction.ui_locales, request && request.query && request.query.ui_locales);
}

/** The best guess when no language was asked for. */
function guessed(event) {
  const { transaction, request } = event;
  return pick(transaction && transaction.locale, request && request.language);
}

exports.onExecutePreUserRegistration = async (event, api) => {
  const lang = chosen(event) || guessed(event);
  if (lang) api.user.setUserMetadata('lang', lang);
};

/** The ID token's claim the API reads to give a new account the language it was signed up in (`Fields.LANG_CLAIM`). */
const LANG_CLAIM = 'https://pulsarkids.com/lang';

exports.onExecutePostLogin = async (event, api) => {
  const kept = pick((event.user.user_metadata || {}).lang);
  const asks = chosen(event) || (kept ? null : guessed(event));
  if (asks && kept !== asks) api.user.setUserMetadata('lang', asks);
  // The language of the sign-up comes first: a parent who signed up in English and opens the
  // confirmation on a phone in Ukrainian still gets an English cabinet.
  const lang = kept || asks;
  if (lang) api.idToken.setCustomClaim(LANG_CLAIM, lang);
};
