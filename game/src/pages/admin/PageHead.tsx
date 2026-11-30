import { createContext, useContext, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { AdminIcon, type AdminIconId } from './AdminIcon';
import styles from './Admin.module.css';

export interface TabLink {
  to: string;
  icon: AdminIconId;
  label: string;
}

const SectionTabs = createContext<{ label: string; tabs: TabLink[] } | null>(null);

/** A section of several pages («Налаштування»): every `PageHead` inside shows its pages as tabs under the title. */
export function TabbedSection({ label, tabs, children }: { label: string; tabs: TabLink[]; children: ReactNode }) {
  return <SectionTabs.Provider value={{ label, tabs }}>{children}</SectionTabs.Provider>;
}

/**
 * The top of every admin page: its icon and name, the numbers beside it, its buttons on the right, and — in a section
 * of several pages — the tabs. A page shows it while it is still loading too, so the tabs never jump.
 */
export function PageHead({ icon, title, totals, children }: { icon: AdminIconId; title: ReactNode; totals?: ReactNode; children?: ReactNode }) {
  const section = useContext(SectionTabs);
  return (
    <>
      <header className={styles.header}>
        <h1>
          <AdminIcon id={icon} /> {title}
        </h1>
        <div className={styles.totals}>{totals}</div>
        {children}
      </header>
      {section && (
        <nav className={styles.tabs} aria-label={section.label}>
          {section.tabs.map((tab) => (
            <NavLink key={tab.to} to={tab.to} end className={({ isActive }) => (isActive ? `${styles.tab} ${styles.tabOn}` : styles.tab)}>
              <AdminIcon id={tab.icon} /> {tab.label}
            </NavLink>
          ))}
        </nav>
      )}
    </>
  );
}
