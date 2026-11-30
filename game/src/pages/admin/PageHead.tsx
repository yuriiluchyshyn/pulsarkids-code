import type { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AdminIcon, type AdminIconId } from './AdminIcon';
import { sectionOf } from './sections';
import styles from './Admin.module.css';

/**
 * The top of every admin page: its icon and name, the numbers beside it, its buttons on the right. On a phone, where
 * the side panel is a strip with no room for sub-items, the pages of the section are tabs under it.
 */
export function PageHead({ icon, title, totals, children }: { icon: AdminIconId; title: ReactNode; totals?: ReactNode; children?: ReactNode }) {
  const section = sectionOf(useLocation().pathname);
  return (
    <>
      <header className={styles.header}>
        <h1>
          <AdminIcon id={icon} /> {title}
        </h1>
        <div className={styles.totals}>{totals}</div>
        {children}
      </header>
      {section?.pages && (
        <nav className={`${styles.tabs} ${styles.phoneTabs}`} aria-label={section.label}>
          {section.pages.map((page) => (
            <NavLink key={page.to} to={page.to} end className={({ isActive }) => (isActive ? `${styles.tab} ${styles.tabOn}` : styles.tab)}>
              <AdminIcon id={page.icon} /> {page.label}
            </NavLink>
          ))}
        </nav>
      )}
    </>
  );
}
