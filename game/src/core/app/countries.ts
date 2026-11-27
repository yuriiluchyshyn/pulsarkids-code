/**
 * The countries a parent can choose for a child (ISO 3166-1 alpha-2, lower case) — the 192 of the games. Their names
 * are the browser's own, in the cabinet's language (`Intl.DisplayNames`), so no list of names is kept here.
 */
// prettier-ignore
export const COUNTRY_CODES: readonly string[] = [
  'ua', 'us', 'gb', 'fr', 'de', 'it', 'pl', 'jp', 'ca', 'es', 'cn', 'br', 'tr', 'gr', 'eg', 'in',
  'au', 'mx', 'ar', 'ch', 'se', 'no', 'nl', 'pt', 'kr', 'il', 'at', 'cz', 'be', 'dk', 'fi', 'ie',
  'hu', 'ro', 'bg', 'hr', 'sk', 'lt', 'lv', 'ee', 'md', 'ge', 'sa', 'ae', 'th', 'vn', 'za', 'nz',
  'cu', 'jm', 'cl', 'co', 'pe', 'is', 'rs', 'si', 'cy', 'mt', 'lu', 'mc', 'kz', 'am', 'az', 'uz',
  'mn', 'pk', 'id', 'ph', 'my', 'sg', 'np', 'ir', 'iq', 'qa', 'jo', 'lb', 'ma', 'tn', 'dz', 'ke',
  'ng', 'et', 'gh', 'tz', 've', 'uy', 'py', 'bo', 'ec', 'cr', 'pa', 'do', 'ht', 'bs', 'gt', 'hn',
  'me', 'mk', 'al', 'ba', 'ad', 'li', 'sm', 'va', 'kp', 'af', 'bd', 'lk', 'mm', 'kh', 'la', 'bt',
  'mv', 'kw', 'bh', 'om', 'ye', 'sy', 'tj', 'tm', 'kg', 'bn', 'tl', 'ly', 'sd', 'ss', 'sn', 'ci',
  'cm', 'ug', 'rw', 'zw', 'zm', 'ao', 'mz', 'mg', 'na', 'bw', 'ml', 'ne', 'td', 'bf', 'gn', 'sl',
  'lr', 'tg', 'bj', 'ga', 'cg', 'cd', 'cf', 'gq', 'er', 'dj', 'so', 'bi', 'mw', 'ls', 'sz', 'mr',
  'gm', 'gw', 'cv', 'st', 'km', 'sc', 'mu', 'ni', 'sv', 'bz', 'gy', 'sr', 'tt', 'bb', 'lc', 'vc',
  'gd', 'ag', 'dm', 'kn', 'fj', 'pg', 'ws', 'to', 'vu', 'sb', 'ki', 'tv', 'nr', 'pw', 'fm', 'mh',
];

/** A country's name in `lang`, as the browser names it (its code when the browser cannot). */
export function countryName(code: string, lang: string): string {
  try {
    return new Intl.DisplayNames([lang], { type: 'region' }).of(code.toUpperCase()) ?? code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

/** A country's flag — the two regional-indicator letters of its code, as the language menu shows a flag. */
export function countryFlag(code: string): string {
  const upper = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return '';
  return String.fromCodePoint(...[...upper].map((letter) => 0x1f1e6 + letter.charCodeAt(0) - 65));
}

/** A country as its flag and name, for a list of countries. */
export function countryLabel(code: string, lang: string): string {
  return `${countryFlag(code)} ${countryName(code, lang)}`.trim();
}
