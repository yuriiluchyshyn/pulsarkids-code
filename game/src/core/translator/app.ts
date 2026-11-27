/**
 * The texts of the app — the child's game and the parents' cabinet. Every
 * phrase lives in `src/locales/app/<lang>/` under its key, one file per area
 * (the rest in `common.json`, paying in `billing.json`, the cabinet in
 * `parent.json`, the themes in `themes.json`); the Ukrainian files are the ones the
 * keys are read from, so a key that does not exist there does not compile. The engine (`@pulsar/i18n`) is shared with the public
 * site; the texts and the languages are the game's own.
 */
import { createTranslator, type Dict, type KeyOf, type Params } from '@pulsar/i18n';
import { DEFAULT_LANG, type LangCode } from '@/core/language';
import enCommon from '@/locales/app/en/common.json';
import enBilling from '@/locales/app/en/billing.json';
import enParent from '@/locales/app/en/parent.json';
import enThemes from '@/locales/app/en/themes.json';
import plCommon from '@/locales/app/pl/common.json';
import plBilling from '@/locales/app/pl/billing.json';
import plParent from '@/locales/app/pl/parent.json';
import plThemes from '@/locales/app/pl/themes.json';
import ukCommon from '@/locales/app/uk/common.json';
import ukBilling from '@/locales/app/uk/billing.json';
import ukParent from '@/locales/app/uk/parent.json';
import ukThemes from '@/locales/app/uk/themes.json';

const uk = { ...ukCommon, ...ukBilling, ...ukParent, ...ukThemes };
const en = { ...enCommon, ...enBilling, ...enParent, ...enThemes };
const pl = { ...plCommon, ...plBilling, ...plParent, ...plThemes };

export type AppKey = KeyOf<typeof uk>;
export type { Params };

/** `tApp('pl', 'hub.play')` — for code outside React; components use `useT()`. */
export const tApp = createTranslator<AppKey, LangCode>({ uk, en, pl } as Record<LangCode, Dict>, DEFAULT_LANG);

/** A translator already bound to its language. */
export type T = (key: AppKey, params?: Params) => string;
export const translatorOf = (lang: LangCode): T => (key, params) => tApp(lang, key, params);
