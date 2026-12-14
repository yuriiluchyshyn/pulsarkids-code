import { LangProvider, useGameLang, useLang, useParentLang, useT } from '@pulsar/ui/app/core/translator';
import { useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { VoiceGuard } from '@pulsar/ui/app/core/audio/voice';
import { AnalyticsPages } from '@pulsar/ui/app/core/app/analytics';
import { ThemeProvider } from '@pulsar/ui/app/core/theme/ThemeProvider';
import { useAuthStore } from '@pulsar/ui/app/core/account/auth/useAuthStore';
import { useRemoteSync } from '@pulsar/ui/app/core/account/sync/useRemoteSync';
import { adminUrl, portalBase, worksheetsUrl } from '@pulsar/ui/app/core/app/portal';
import { TimeHeader } from '@pulsar/ui/app/components/layout/TimeHeader';
import { AccountClock } from '@pulsar/ui/app/components/layout/AccountClock';
import splash from '@pulsar/ui/app/components/ui/SplashButton.module.css';
import { SpaceLoader, SpaceScreen } from '@pulsar/ui/app/components/ui/SpaceLoader';
import { ThemeDecor } from '@pulsar/ui/app/components/theme/ThemeDecor';
import { BusyOverlay } from '@pulsar/ui/app/components/busy/BusyOverlay';
import { LoginPage } from '@/pages/auth/LoginPage';
import { ParentPage } from '@/pages/parent/ParentPage';
import { SubscriptionPage } from '@/pages/parent/SubscriptionPage';
import { MailAnswerPage } from '@/pages/parent/MailAnswerPage';
import { MailPage } from '@/pages/parent/MailPage';

/** Full-screen message shown while the save loads (or fails to) after login. */
function SyncSplash({ error }: { error?: boolean }) {
  const t = useT();
  const logout = useAuthStore((s) => s.logout);
  return (
    <SpaceScreen>
      {error ? (
        <span className="emoji" style={{ fontSize: '3rem' }} aria-hidden>
          😿
        </span>
      ) : (
        <SpaceLoader label={t('app.loading')} />
      )}
      {error ? (
        <>
          <p style={{ fontWeight: 700 }}>{t('app.loadFailed')}</p>
          <p className="muted">{t('app.loadFailedHint')}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className={splash.button} onClick={() => window.location.reload()}>
              {t('common.retry')}
            </button>
            <button type="button" className={`${splash.button} ${splash.softer}`} onClick={logout}>
              {t('common.logout')}
            </button>
          </div>
        </>
      ) : null}
    </SpaceScreen>
  );
}

/** The language of a part of the app: the cabinet's own; the shared header (`TimeHeader`) speaks the game's. */
function InLang({ of, children }: { of: 'game' | 'parent'; children: ReactNode }) {
  const game = useGameLang();
  const parent = useParentLang();
  return <LangProvider lang={of === 'parent' ? parent : game}>{children}</LangProvider>;
}

/** The cabinet once the family's save is loaded: only the parents' pages — never the child's hub. */
function SyncedRoutes() {
  const status = useRemoteSync();
  if (status === 'error') return <SyncSplash error />;
  if (status !== 'ready') return <SyncSplash />;
  return (
    <InLang of="parent">
      <Routes>
        <Route path="/parent" element={<ParentPage />} />
        <Route path="/parent/subscription" element={<SubscriptionPage />} />
        <Route path="/parent/subscription/plan" element={<Navigate to="/parent/subscription?change=1" replace />} />
        <Route path="/parent/audio" element={<Navigate to="/parent" replace />} />
        <Route path="*" element={<Navigate to="/parent" replace />} />
      </Routes>
    </InLang>
  );
}

/** Gate: the cabinet asks for the parents' session; whoever comes without one signs in. */
function ProtectedApp() {
  const token = useAuthStore((s) => s.token);
  if (!token) return <Navigate to="/parent-login" replace />;
  return <SyncedRoutes />;
}

/** The old address of the sheets to print: they are the public site's now, in the visitor's language. */
function ToWorksheets() {
  const lang = useLang();
  useEffect(() => window.location.replace(worksheetsUrl(lang)), [lang]);
  return null;
}

/** The admin panel is an app of its own (`admin.pulsarkids.com`, pulsar-kids-admin): an old link goes there. */
function ToAdmin() {
  useEffect(() => window.location.replace(adminUrl(window.location.pathname.replace(/^.*?\/admin/, '') || '/')), []);
  return null;
}

/**
 * The parents' cabinet (`/parents/…`): the parents' sign-in, the cabinet itself, and the pages a letter's link opens
 * (unsubscribe, a letter's question). The child's game is pulsar-kids-game (`/play/…`).
 */
export function App() {
  return (
    // The router runs under the portal's path (`/parents`); on a developer's machine at the root.
    <BrowserRouter basename={portalBase()}>
      {/* Inside the router: the grown-ups' pages wear the default theme, whichever child is chosen. */}
      <ThemeProvider>
        <VoiceGuard />
        <AnalyticsPages />
        <div className="app-shell">
          <ThemeDecor />
          <InLang of="game">
            <TimeHeader />
            <AccountClock />
          </InLang>
          <Routes>
            {/* One parents' login, at one address. */}
            <Route path="/login" element={<Navigate to="/parent-login" replace />} />
            <Route path="/parent-login" element={<LoginPage />} />
            <Route path="/admin/*" element={<ToAdmin />} />
            <Route path="/printables" element={<ToWorksheets />} />
            {/* «Розсилка»: every letter's «unsubscribe» lands here with its own token, signed in or not. */}
            <Route path="/parent/mail" element={<MailPage />} />
            {/* The question of a letter: its answer is sent here, with the letter's own token. */}
            <Route path="/parent/mail-answer" element={<MailAnswerPage />} />
            {/* A partner's old-style link (spec v2.0 §3.2) — the parents' sign-in, its promo code kept. */}
            <Route path="/register" element={<Navigate to={`/parent-login${window.location.search}`} replace />} />
            <Route path="/*" element={<ProtectedApp />} />
          </Routes>
          {/* The veil of every blocking wait for the server (`core/app/busy.ts`). */}
          <BusyOverlay />
        </div>
      </ThemeProvider>
    </BrowserRouter>
  );
}
