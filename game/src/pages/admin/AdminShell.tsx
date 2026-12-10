import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { adminMailApi, API_ROOT } from '@/core/account/api/client';
import { apiInfo, type ApiInfo } from '@pulsar/platform/browser';
import { AdminIcon } from './AdminIcon';
import { SECTIONS, sectionOf } from './sections';
import styles from './Admin.module.css';

/** Letters to hello@ nobody has opened in «Пошта» yet. */
function useUnreadMail(adminKey: string): number {
  const { pathname } = useLocation();
  const [count, setCount] = useState(0);
  useEffect(() => {
    let alive = true;
    adminMailApi
      .threads(adminKey)
      .then(({ unread }) => alive && setCount(unread))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [adminKey, pathname]);
  return count;
}

/** A moment as the owner reads it, Kyiv time: «08.12 14:05». */
const when = (iso: string | null | undefined): string =>
  iso ? new Date(iso).toLocaleString('uk-UA', { timeZone: 'Europe/Kyiv', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';

/** What is live: the game's version and build (this page) and the API's (asked of it) — docs/architecture/versions.md. */
function useVersions(): string[] {
  const [server, setServer] = useState<ApiInfo | null>(null);
  useEffect(() => {
    let alive = true;
    void apiInfo(API_ROOT).then((v) => alive && setServer(v));
    return () => {
      alive = false;
    };
  }, []);
  return [`Гра ${__PULSAR_VERSION__} · ${when(__PULSAR_BUILT__)}`, `API ${server?.version ?? '—'} · ${when(server?.builtAt)}`];
}

/**
 * The frame of every admin page: the sections in a panel on the left (a strip along the top on a phone), the pages of
 * the open one under it, the chosen page on the right.
 */
export function AdminShell({ adminKey, onLogout, children }: { adminKey: string; onLogout: () => void; children: ReactNode }) {
  const unreadMail = useUnreadMail(adminKey);
  const opened = sectionOf(useLocation().pathname);
  const versions = useVersions();
  return (
    <div className={styles.shell}>
      <aside className={styles.side}>
        <strong className={styles.sideTitle}><AdminIcon id="tools" /> Адмінпанель</strong>
        <nav className={styles.sideNav} aria-label="Розділи адмінпанелі">
          {SECTIONS.map(({ path, icon, label, pages }) => (
            <Fragment key={path}>
              <NavLink
                to={path}
                // «Акаунти» is the root: without `end` it would be lit on every page.
                end={path === '/admin'}
                className={({ isActive }) => [styles.sideLink, isActive && styles.sideLinkOn, isActive && pages && styles.sideLinkOpen].filter(Boolean).join(' ')}
              >
                <AdminIcon id={icon} />
                {label}
                {path === '/admin/mail' && unreadMail > 0 && (
                  <span className={styles.sideBadge} title="Непрочитаних листів">
                    {unreadMail}
                  </span>
                )}
              </NavLink>
              {pages && opened?.path === path && (
                <div className={styles.sideSub} role="group" aria-label={label}>
                  {pages.map((page) => (
                    <NavLink key={page.to} to={page.to} end className={({ isActive }) => (isActive ? `${styles.sideSubLink} ${styles.sideLinkOn}` : styles.sideSubLink)}>
                      {page.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </Fragment>
          ))}
        </nav>
        <button type="button" className={`${styles.btn} ${styles.sideOut}`} onClick={onLogout}>
          <AdminIcon id="exit" /> Вийти
        </button>
        <small className={styles.sideVersion} title="Версія і коли задеплоєно (за Києвом)">
          {versions.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </small>
      </aside>
      <main className={styles.shellMain}>{children}</main>
    </div>
  );
}
