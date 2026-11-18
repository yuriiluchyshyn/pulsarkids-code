import { useDeviceLang, useT } from '@/core/translator';
import { language, type LangCode } from '@/core/language';
import { offeredGameLangs, useAvailability } from '@/core/app/availability';
import styles from './LoginPage.module.css';

/**
 * The language of the login pages, changed by hand. Until it is touched the
 * page speaks what `useDeviceLang` offered (the choice made on the site, the
 * country, the browser); a tap here is a choice like the site's — remembered
 * for the site, `play.` and `parents.` alike, and the language Auth0 opens in.
 *
 * Only the languages offered in the visitor's country are listed, plus the
 * one on the screen; with a single language there is nothing to switch.
 */
export function LoginLangSwitch() {
  const t = useT();
  const lang = useDeviceLang((s) => s.lang);
  const choose = useDeviceLang((s) => s.choose);
  const offered = offeredGameLangs(useAvailability());
  const langs: readonly LangCode[] = offered.includes(lang) ? offered : [lang, ...offered];
  if (langs.length < 2) return null;

  return (
    <div className={styles.langSwitch} role="group" aria-label={t('common.language')}>
      {langs.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          className={styles.langOption}
          aria-pressed={code === lang}
          aria-label={language(code).name}
          onClick={() => choose(code)}
        >
          {language(code).short}
        </button>
      ))}
    </div>
  );
}
