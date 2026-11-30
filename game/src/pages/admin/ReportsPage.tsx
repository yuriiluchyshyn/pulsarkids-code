import { Navigate, Route, Routes } from 'react-router-dom';
import { SourcesPage } from './SourcesPage';
import { GamesPage } from './GamesPage';

/**
 * `/admin/reports/*` — what is only read, a page each: where the accounts come
 * from, the summary of every game. (The outbox of our letters moved to «📬 Пошта», the addresses left for the worksheets to «📩 Аркуші: пошта».)
 */
export function ReportsPage({ adminKey }: { adminKey: string }) {
  return (
    <Routes>
      <Route index element={<SourcesPage adminKey={adminKey} />} />
      <Route path="games" element={<GamesPage />} />
      <Route path="leads" element={<Navigate to="/admin/leads" replace />} />
      <Route path="mail" element={<Navigate to="/admin/mail/outbox" replace />} />
    </Routes>
  );
}
