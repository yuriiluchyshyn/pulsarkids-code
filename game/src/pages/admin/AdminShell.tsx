import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { adminApi, adminMailApi } from '@/core/account/api/client';
import styles from './Admin.module.css';

/**
 * The sections of the admin area, in the order the side panel lists them.
 * A new section is one line here plus its `<Route>` in `AdminPage`. A section
 * with several pages («Звіти», «Налаштування») shows them as tabs of its own.
 */
export const SECTIONS: { path: string; icon: string; label: string }[] = [
  { path: '/admin', icon: '👨‍👩‍👧', label: 'Акаунти' },
  { path: '/admin/feedback', icon: '✉️', label: 'Звернення' },
  { path: '/admin/mail', icon: '📬', label: 'Пошта' },
  { path: '/admin/leads', icon: '📩', label: 'Аркуші: пошта' },
  { path: '/admin/links', icon: '🔗', label: 'Посилання' },
  { path: '/admin/offers', icon: '🎟️', label: 'Офери' },
  { path: '/admin/promocodes', icon: '🎫', label: 'Промокоди' },
  { path: '/admin/referrals', icon: '🎁', label: 'Запрошення' },
  { path: '/admin/reports', icon: '📊', label: 'Звіти' },
  { path: '/admin/settings', icon: '⚙️', label: 'Налаштування' },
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
        <strong className={styles.sideTitle}>🛠️ Адмінпанель</strong>
        <nav className={styles.sideNav} aria-label="Розділи адмінпанелі">
          {SECTIONS.map(({ path, icon, label }) => (
            <NavLink
              key={path}
              to={path}
              // «Акаунти» is the root: without `end` it would be lit on every page.
              end={path === '/admin'}
              className={({ isActive }) => (isActive ? `${styles.sideLink} ${styles.sideLinkOn}` : styles.sideLink)}
            >
              <span aria-hidden>{icon}</span>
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
          Вийти
        </button>
      </aside>
      <main className={styles.shellMain}>{children}</main>
    </div>
  );
}
