import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { VoiceGuard } from '@pulsar/ui/app/core/audio/voice';
import { ThemeProvider } from '@pulsar/ui/app/core/theme/ThemeProvider';
import { ThemeDecor } from '@pulsar/ui/app/components/theme/ThemeDecor';
import { BusyOverlay } from '@pulsar/ui/app/components/busy/BusyOverlay';

// The admin's pages, loaded once the app is up (they are most of its code).
const AdminPage = lazy(() => import('@/pages/admin/AdminPage').then((m) => ({ default: m.AdminPage })));

/**
 * The admin panel (`admin.pulsarkids.com`, guarded by the server-side ADMIN_KEY): its sections live under `/admin/…`
 * as they did in the game; the bare address opens them.
 */
export function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <VoiceGuard />
        <div className="app-shell">
          <ThemeDecor />
          <Routes>
            <Route
              path="/admin/*"
              element={
                <Suspense fallback={null}>
                  <AdminPage />
                </Suspense>
              }
            />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
          <BusyOverlay />
        </div>
      </ThemeProvider>
    </BrowserRouter>
  );
}
