import type { AdminIconId } from './AdminIcon';

export interface SectionPage {
  to: string;
  icon: AdminIconId;
  label: string;
}

export interface Section {
  path: string;
  icon: AdminIconId;
  label: string;
  /** The pages of a section that has several: sub-items of the side panel, tabs under the title on a phone. */
  pages?: SectionPage[];
}

/**
 * The sections of the admin area, in the order the side panel lists them.
 * A new section is one line here plus its `<Route>` in `AdminPage`; a new page of a section is one line of its `pages`.
 */
export const SECTIONS: Section[] = [
  { path: '/admin', icon: 'users', label: 'Акаунти' },
  {
    path: '/admin/mail',
    icon: 'mail',
    label: 'Пошта',
    pages: [
      { to: '/admin/mail', icon: 'letter', label: 'Листування' },
      { to: '/admin/mail/mailings', icon: 'users', label: 'Розсилки' },
      { to: '/admin/mail/answers', icon: 'chart', label: 'Відповіді' },
      { to: '/admin/mail/notices', icon: 'sheet', label: 'Зміни умов' },
      { to: '/admin/mail/outbox', icon: 'queue', label: 'Черга' },
      { to: '/admin/mail/scenarios', icon: 'tools', label: 'Сценарії' },
      { to: '/admin/mail/templates', icon: 'sheet', label: 'Шаблони' },
    ],
  },
  { path: '/admin/links', icon: 'link', label: 'Посилання' },
  { path: '/admin/referrals', icon: 'gift', label: 'Запрошення' },
  {
    path: '/admin/reports',
    icon: 'chart',
    label: 'Звіти',
    pages: [
      { to: '/admin/reports', icon: 'chart', label: 'Джерела' },
      { to: '/admin/reports/games', icon: 'game', label: 'Ігри' },
    ],
  },
  {
    path: '/admin/settings',
    icon: 'gear',
    label: 'Налаштування',
    pages: [
      { to: '/admin/settings', icon: 'gear', label: 'Основне' },
      { to: '/admin/settings/mailing', icon: 'mail', label: 'Розсилка' },
      { to: '/admin/settings/speech', icon: 'speech', label: 'Google Speech' },
      { to: '/admin/settings/plans', icon: 'plans', label: 'Плани та вітрина' },
    ],
  },
];

/** The section an address belongs to («Акаунти» is the root of every address, so it is never found by its beginning). */
export function sectionOf(pathname: string): Section | undefined {
  return SECTIONS.find(({ path }) => path !== '/admin' && (pathname === path || pathname.startsWith(`${path}/`)));
}
