import { Route, Routes } from 'react-router-dom';
import { SourcesPage } from './SourcesPage';
import { GamesPage } from './GamesPage';
import { LeadsPage } from './LeadsPage';
import { Tabs } from './Table';

const TABS = [
  { to: '/admin/reports', label: '📊 Джерела' },
  { to: '/admin/reports/games', label: '🎮 Ігри' },
  { to: '/admin/reports/leads', label: '📩 Адреси з аркушів' },
];

/**
 * `/admin/reports/*` — what is only read, a tab each: where the accounts come
 * from, the summary of every game, and the addresses left on the site to print the worksheets.
 */
export function ReportsPage({ adminKey }: { adminKey: string }) {
  return (
    <>
      <Tabs label="Звіти" tabs={TABS} />
      <Routes>
        <Route index element={<SourcesPage adminKey={adminKey} />} />
        <Route path="games" element={<GamesPage />} />
        <Route path="leads" element={<LeadsPage adminKey={adminKey} />} />
      </Routes>
    </>
  );
}
