import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { adminApi, adminMailApi } from '@/core/account/api/client';
import { AdminIcon, type AdminIconId } from './AdminIcon';
import styles from './Admin.module.css';

/**
 * The sections of the admin area, in the order the side panel lists them.
 * A new section is one line here plus its `<Route>` in `AdminPage`. A section
 * with several pages («Звіти», «Налаштування») shows them as tabs of its own.
 */
export const SECTIONS: { path: string; icon: AdminIconId; label: string }[] = [
  { path: '/admin', icon: 'users', label: 'Акаунти' },
  { path: '/admin/feedback', icon: 'letter', label: 'Звернення' },
  { path: '/admin/mail', icon: 'mail', label: 'Пошта' },
  { path: '/admin/leads', icon: 'sheet', label: 'Аркуші: пошта' },
  { path: '/admin/links', icon: 'link', label: 'Посилання' },
  { path: '/admin/referrals', icon: 'gift', label: 'Запрошення' },
  { path: '/admin/reports', icon: 'chart', label: 'Звіти' },
  { path: '/admin/settings', icon: 'gear', label: 'Налаштування' },
];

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
 * The frame of every admin page: the sections in a panel on the left (a strip
 * along the top on a phone), the chosen one on the right.
 */
export function AdminShell({ adminKey, onLogout, children }: { adminKey: string; onLogout: () => void; children: ReactNode }) {
  const newLetters = useNewLetters(adminKey);
  const unreadMail = useUnreadMail(adminKey);
  return (
    <div className={styles.shell}>
      <aside className={styles.side}>
        <strong className={styles.sideTitle}><AdminIcon id="tools" /> Адмінпанель</strong>
        <nav className={styles.sideNav} aria-label="Розділи адмінпанелі">
          {SECTIONS.map(({ path, icon, label }) => (
            <NavLink
              key={path}
              to={path}
              // «Акаунти» is the root: without `end` it would be lit on every page.
              end={path === '/admin'}
              className={({ isActive }) => (isActive ? `${styles.sideLink} ${styles.sideLinkOn}` : styles.sideLink)}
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
