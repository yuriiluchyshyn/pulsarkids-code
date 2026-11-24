/**
 * Remembers the language a parent signs in (or signs up) in as
 * `user_metadata.lang` — what the email templates read (scripts/auth0/emails/),
 * so the confirmation link, a password reset and a code arrive in the
 * language of the login page, not always in Ukrainian.
 *
 * The language is `ui_locales` of the sign-in, which the game sets from the
 * login page's language (`auth0Locale` in game/src/pages/auth/Auth0Login.tsx);
 * else the browser's. Bound to two triggers by scripts/auth0/emails.sh:
 *   pre-user-registration — before the first email (the confirmation) is sent;
 *   post-login            — a later change of language follows the parent; the ID token carries
 *                           the language as a claim, which the API gives a new account.
 */
const LANGS = ['uk', 'en', 'pl'];

function asked(event) {
  const query = (event.request && event.request.query) || {};
  const tags = [query.ui_locales, event.request && event.request.language]
    .filter(Boolean)
    .join(' ')
    .split(/[\s,]+/)
    .map((tag) => tag.toLowerCase().slice(0, 2));
  return tags.find((code) => LANGS.includes(code)) || null;
}

exports.onExecutePreUserRegistration = async (event, api) => {
  const lang = asked(event);
  if (lang) api.user.setUserMetadata('lang', lang);
};

/** The ID token's claim the API reads to give a new account the language it was signed up in (`Fields.LANG_CLAIM`). */
const LANG_CLAIM = 'https://pulsarkids.com/lang';

exports.onExecutePostLogin = async (event, api) => {
  const asks = asked(event);
  const kept = (event.user.user_metadata || {}).lang;
  if (asks && kept !== asks) api.user.setUserMetadata('lang', asks);
  // The language of the sign-up comes first: a parent who signed up in English and opens the
  // confirmation on a phone in Ukrainian still gets an English cabinet.
  const lang = (LANGS.includes(kept) && kept) || asks;
  if (lang) api.idToken.setCustomClaim(LANG_CLAIM, lang);
};
