import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { adminApi, adminMailApi } from '@/core/account/api/client';
import { AdminIcon } from './AdminIcon';
import { SECTIONS, sectionOf } from './sections';
import styles from './Admin.module.css';

/** Letters nobody has answered yet — shown as a badge next to «Звернення». */
function useNewLetters(adminKey: string): number {
  const { pathname } = useLocation();
  const [count, setCount] = useState(0);
  useEffect(() => {
    let alive = true;
    adminApi
      .listFeedback(adminKey)
      .then(({ letters }) => alive && setCount(letters.filter((l) => l.status === 'new').length))
      .catch(() => {});
    return () => {
      alive = false;
    };
    // Asked again on every change of section: a letter may have been answered meanwhile.
  }, [adminKey, pathname]);
  return count;
}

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

/**
 * The frame of every admin page: the sections in a panel on the left (a strip along the top on a phone), the pages of
 * the open one under it, the chosen page on the right.
 */
export function AdminShell({ adminKey, onLogout, children }: { adminKey: string; onLogout: () => void; children: ReactNode }) {
  const newLetters = useNewLetters(adminKey);
  const unreadMail = useUnreadMail(adminKey);
  const opened = sectionOf(useLocation().pathname);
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
                {path === '/admin/feedback' && newLetters > 0 && (
                  <span className={styles.sideBadge} title="Нових звернень">
                    {newLetters}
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
      </aside>
      <main className={styles.shellMain}>{children}</main>
    </div>
  );
}
