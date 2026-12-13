import { LangProvider, useGameLang, useLang, useParentLang, useT } from '@/core/translator';
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { VoiceGuard } from '@/core/audio/voice';
import { useTapToRead } from '@/core/audio/tapToRead';
import { AnalyticsEvent, AnalyticsPages, AnalyticsParam, track } from '@/core/app/analytics';
import { gameOfPath } from '@/core/child/starterGame';
import { ThemeProvider } from '@/core/theme/ThemeProvider';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useRemoteSync } from '@/core/account/sync/useRemoteSync';
import { retrySeat, useGameSeat, useGameSeatKeeper } from '@/core/account/sync/gameSeat';
import { getPortal, portalBase, portalUrl, worksheetsUrl } from '@/core/app/portal';
import { seatGuest, useDemo, useTrialVoice } from '@/core/app/demo';
import { signupSource } from '@/core/app/attribution';
import { pendingPromo } from '@/core/app/promo';
import { pendingRef } from '@/core/app/referral';
import { useChildScreen } from '@/core/app/childScreen';
import { SIGNUP_PARAM, queryOfSource } from '@pulsar/platform';
import { DemoOver } from '@/components/demo/DemoOver';
import { LoginPage } from '@/pages/auth/LoginPage';
import { ChildLoginPage } from '@/pages/auth/ChildLoginPage';
import { HubPage } from '@/pages/child/HubPage';
import { firstGamePath } from '@/core/child/firstGame';
import { launchAsked, launchTaken } from '@/core/app/childWizardLinks';
import { GamePage } from '@/pages/child/GamePage';
import { PathPage } from '@/pages/child/PathPage';
import { VaultPage } from '@/pages/child/VaultPage';
import { WorldPage } from '@/pages/child/WorldPage';
import { ParentPage } from '@/pages/parent/ParentPage';
import { SubscriptionPage } from '@/pages/parent/SubscriptionPage';
import { MailAnswerPage } from '@/pages/parent/MailAnswerPage';
import { MailPage } from '@/pages/parent/MailPage';
import { ChildSelectPage } from '@/pages/auth/ChildSelectPage';
import { TimeHeader } from '@/components/layout/TimeHeader';
import { AccountClock } from '@/components/layout/AccountClock';
import { ChildBlocked } from '@/components/layout/ChildBlocked';
import { useLimits } from '@/core/account/billing/useLimits';
import splash from '@/components/ui/SplashButton.module.css';
import { SpaceLoader, SpaceScreen } from '@/components/ui/SpaceLoader';
import { ThemeDecor } from '@/components/theme/ThemeDecor';
import { QuickAccess } from '@/components/quick/QuickAccess';
import { BusyOverlay } from '@/components/busy/BusyOverlay';
import { PortraitOnly } from '@/components/portrait/PortraitOnly';

// Loaded on demand: the admin tool is never part of what a child downloads.
const AdminPage = lazy(() => import('@/pages/admin/AdminPage').then((m) => ({ default: m.AdminPage })));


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

/**
 * The child's game is open on another device (docs/specs/features/one-game-session.feature): `busy` — someone else
 * plays and the game does not open here; `taken` — this device was silent, the game moved on, nothing more is saved
 * from here. Calm words, no blame: «Спробувати ще раз», another child, or sign out.
 */
function GameBusy({ taken }: { taken: boolean }) {
  const t = useT();
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  // A child's session holds its own profile only: «Хто грає?» itself shows whether there are others.
  const own = useAuthStore((s) => s.childId !== null);
  const several = useGameStore((s) => s.children.length > 1) || own;
  return (
    <SpaceScreen>
      <span className="emoji" style={{ fontSize: '3rem' }} aria-hidden>
        🚀
      </span>
      <p style={{ fontWeight: 700 }}>{t(taken ? 'app.gameTaken' : 'app.gameBusy')}</p>
      <p className="muted">{t(taken ? 'app.gameTakenHint' : 'app.gameBusyHint')}</p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button type="button" className={splash.button} onClick={retrySeat}>
          {t('common.retry')}
        </button>
        {several && (
          <button type="button" className={`${splash.button} ${splash.soft}`} onClick={() => navigate('/who')}>
            {t('app.gameChoose')}
          </button>
        )}
        <button type="button" className={`${splash.button} ${splash.softer}`} onClick={logout}>
          {t('common.logout')}
        </button>
      </div>
    </SpaceScreen>
  );
}

/**
 * The language of a part of the app. The child's screens are in the language
 * of the child's game, the parents' in the cabinet's; before anyone has signed
 * in (and on the login pages) it is the language offered to this device.
 */
function InLang({ of, children }: { of: 'game' | 'parent'; children: ReactNode }) {
  const game = useGameLang();
  const parent = useParentLang();
  return <LangProvider lang={of === 'parent' ? parent : game}>{children}</LangProvider>;
}

/**
 * The hub — or, when a letter's link asked for the child's first game (`core/app/childWizardLinks.ts`), that game,
 * once: the link is used up as it leads there.
 */
function HubOrFirstGame() {
  const [to] = useState(() => {
    if (!launchAsked()) return null;
    const { profile } = useGameStore.getState();
    return firstGamePath(profile.birthYear ?? null, profile.birthMonth ?? null);
  });
  useEffect(() => {
    if (!to) return;
    launchTaken();
    track(AnalyticsEvent.FirstGameLaunch, { [AnalyticsParam.Game]: gameOfPath(to), [AnalyticsParam.Via]: 'email' });
  }, [to]);
  return to && to !== '/' ? <Navigate to={to} replace /> : <HubPage />;
}

/** Routes available only once a save is loaded for the signed-in user. */
/**
 * A developer's machine: a tab of the child's game moved to the cabinet within the app, still with the child's
 * session. The page loads again: on the cabinet's address the parents' session is read (`useAuthStore`, `onCabinet`).
 */
function CabinetReload() {
  useEffect(() => {
    window.location.reload();
  }, []);
  return <SyncSplash />;
}

function SyncedRoutes() {
  const status = useRemoteSync();
  const children = useGameStore((s) => s.children);
  const activeChildId = useGameStore((s) => s.activeChildId);

  const portal = getPortal();
  const blocked = useLimits((s) => s.limits?.blocked === true);
  const childSession = useAuthStore((s) => s.childId);
  const token = useAuthStore((s) => s.token);
  const location = useLocation();
  const seat = useGameSeat((s) => s.status);
  // One game of a child at a time: the child's portal holds the active child's game while it is open.
  const playing = status === 'ready' && portal !== 'parent' && children.some((c) => c.id === activeChildId);
  useGameSeatKeeper(playing ? token : null, playing ? activeChildId : null);

  if (status === 'error') return <SyncSplash error />;
  if (status !== 'ready') return <SyncSplash />;

  // More children than the plan has room for: the children's accounts are paused until the parents settle it.
  if (blocked && childSession && portal !== 'parent') {
    return (
      <InLang of="game">
        <ChildBlocked />
      </InLang>
    );
  }

  // Parent portal (parents.*): ONLY the parent cabinet — never the child hub,
  // so a parent never lands on "обери пригоду".
  if (portal === 'parent') {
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

  const hasChildren = children.length > 0;
  const activeOk = hasChildren && children.some((c) => c.id === activeChildId);
  // Only the dev host may reach the parent cabinet directly; the kid portal
  // (play.*) must never expose it.
  const canReachParent = portal === 'dev';
  const noActiveFallback = canReachParent && !hasChildren ? '/parent' : '/who';
  // The game is another device's: only «Хто грає?» (another child) and, on a developer's machine, the cabinet open.
  const free = location.pathname === '/who' || location.pathname.startsWith('/parent');
  if (activeOk && !free && (seat === 'busy' || seat === 'taken')) {
    return (
      <InLang of="game">
        <GameBusy taken={seat === 'taken'} />
      </InLang>
    );
  }

  return (
    <InLang of="game">
    <Routes>
      {canReachParent && <Route path="/parent" element={childSession ? <CabinetReload /> : <InLang of="parent"><ParentPage /></InLang>} />}
      {canReachParent && <Route path="/parent/subscription" element={childSession ? <CabinetReload /> : <InLang of="parent"><SubscriptionPage /></InLang>} />}
      {canReachParent && <Route path="/parent/subscription/plan" element={<Navigate to="/parent/subscription?change=1" replace />} />}
      {canReachParent && <Route path="/parent/audio" element={<Navigate to="/parent" replace />} />}
      <Route path="/who" element={<ChildSelectPage />} />

      <Route path="/" element={activeOk ? <HubOrFirstGame /> : <Navigate to={noActiveFallback} replace />} />
      <Route
        path="/play/:moduleId/:subId"
        element={activeOk ? <GamePage /> : <Navigate to={noActiveFallback} replace />}
      />
      <Route path="/path/:moduleId/:subId" element={activeOk ? <PathPage /> : <Navigate to={noActiveFallback} replace />} />
      <Route path="/world" element={activeOk ? <WorldPage /> : <Navigate to={noActiveFallback} replace />} />
      <Route path="/vault" element={activeOk ? <VaultPage /> : <Navigate to={noActiveFallback} replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </InLang>
  );
}

/**
 * The trial game (`core/app/demo.ts`): the child's screens for a guest who
 * lives in memory — no account, no save, no clock. Once the first level is
 * finished (`finishDemo`), `DemoOver` — the way to an account — takes the
 * game's place.
 */
function DemoRoutes() {
  const expired = useDemo((s) => s.expired);
  const [seated, setSeated] = useState(false);
  useTrialVoice();

  useEffect(() => {
    seatGuest();
    setSeated(true);
  }, []);

  if (!seated) return null;
  if (expired) {
    return (
      <InLang of="game">
        <DemoOver />
      </InLang>
    );
  }
  return (
    <InLang of="game">
      <Routes>
        <Route path="/" element={<HubPage />} />
        <Route path="/play/:moduleId/:subId" element={<GamePage />} />
        <Route path="/path/:moduleId/:subId" element={<PathPage />} />
        <Route path="/world" element={<WorldPage />} />
        <Route path="/vault" element={<VaultPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </InLang>
  );
}

/**
 * Gate: require a session — or a trial game. Whoever comes without one is sent
 * to the PARENTS' login, on every portal: a newcomer has no nickname and no
 * PIN, so the child's login is a dead end for them, while the parents' is
 * where an account begins. The child's login stays at `/login` for those who
 * are sent there by name (the cabinet's «open the child's game», a parent's
 * sign-out) — and takes over when a child's own session has just ended here,
 * so the child reads why and signs in again.
 */
function ProtectedApp() {
  const token = useAuthStore((s) => s.token);
  const endedAsChild = useAuthStore((s) => s.endedAsChild);
  const demo = useDemo((s) => s.active);
  // The trial is a clean game of its own even for someone signed in: their save is never loaded under it.
  if (demo) return <DemoRoutes />;
  if (!token) return <Navigate to={endedAsChild ? '/login' : '/parent-login'} replace />;
  return <SyncedRoutes />;
}

/**
 * The child portal has no parent cabinet, so a parent who signs in there has
 * nowhere to land (they would end up on the child picker). Whoever comes to
 * it without a session, and its «Вхід для батьків», lead here, and from here
 * to the parents' own portal — told where the visitor came from, because that
 * portal is another origin and cannot read what this one remembered. (In
 * production the server redirects the address itself, before the app.)
 */
function ToParentLogin() {
  useEffect(() => {
    const source = signupSource();
    const query = new URLSearchParams(source ? queryOfSource(source) : '');
    // «Create a parent account» on the child's login goes on to the sign-up form.
    if (new URLSearchParams(window.location.search).has(SIGNUP_PARAM)) query.set(SIGNUP_PARAM, '1');
    // A partner's promo code goes along: what the device kept here is not seen on the parents' portal.
    const promo = pendingPromo();
    if (promo) query.set('promo', promo);
    const ref = pendingRef();
    if (ref) query.set('ref', ref);
    const search = query.toString();
    window.location.replace(portalUrl('parent', '/parent-login') + (search ? `?${search}` : ''));
  }, []);
  return null;
}

/** The old address of the sheets to print: they are the public site's now, in the visitor's language. */
function ToWorksheets() {
  const lang = useLang();
  useEffect(() => window.location.replace(worksheetsUrl(lang)), [lang]);
  return null;
}

/** Root application: theme side-effects + client routing + auth gate. */
/**
 * Tap-to-Read on the child's screens (PRD v4.1 §1.1): any plain text there is
 * read aloud at a tap. Not on the grown-ups' pages (the cabinet, the admin, the logins).
 */
function TapToRead(): null {
  useTapToRead(useChildScreen());
  return null;
}

export function App() {
  // `/login` is the CHILD credential login; the parents.* portal has no child
  // login, so there it is one more name of the parent login and leads to it
  // (one page, one address). `/parent-login` is always the parent login (so a
  // parent can sign in on dev too) — except on the child portal, which sends
  // it to the parents' portal.
  const loginElement = getPortal() === 'parent' ? <Navigate to="/parent-login" replace /> : <ChildLoginPage />;

  return (
    // A portal's router runs under its path (`/play`, `/parents`); on a developer's machine at the root.
    <BrowserRouter basename={portalBase()}>
      {/* Inside the router: the grown-ups' pages wear the default theme, whichever child is chosen. */}
      <ThemeProvider>
        <VoiceGuard />
        <TapToRead />
        <AnalyticsPages />
        <div className="app-shell">
          <ThemeDecor />
          <InLang of="game">
            <TimeHeader />
            <AccountClock />
            {/* The child's offer of quick access: above every page, so a link that asks for it can land on any. */}
            {getPortal() !== 'parent' && <QuickAccess audience="kid" />}
          </InLang>
          <Routes>
            <Route path="/login" element={loginElement} />
            <Route path="/parent-login" element={getPortal() === 'kid' ? <ToParentLogin /> : <LoginPage />} />
            {/* Admin panel — guarded by the server-side ADMIN_KEY; the kids'
                portal (play.*) does not even mount the route. */}
            {getPortal() !== 'kid' && (
              <Route
                path="/admin/*"
                element={
                  <Suspense fallback={null}>
                    <AdminPage />
                  </Suspense>
                }
              />
            )}
            {/* «Аркуші для друку» moved to the public site (`/worksheets/`): an old link is passed on there, in the visitor's language. */}
            <Route path="/printables" element={<ToWorksheets />} />
            {/* «Розсилка»: every letter's «unsubscribe» lands here with its own token, signed in or not. */}
            {getPortal() !== 'kid' && <Route path="/parent/mail" element={<MailPage />} />}
            {/* The question of a letter: its answer is sent here, with the letter's own token. */}
            {getPortal() !== 'kid' && <Route path="/parent/mail-answer" element={<MailAnswerPage />} />}
            {/* A partner's old-style link (spec v2.0 §3.2) — the parents' sign-in, its promo code kept. */}
            <Route path="/register" element={<Navigate to={`/parent-login${window.location.search}`} replace />} />
            <Route path="/*" element={<ProtectedApp />} />
          </Routes>
          {/* The veil of every blocking wait for the server (`core/app/busy.ts`). */}
          <BusyOverlay />
          {/* The child's game is played upright only: a phone held sideways is asked to turn back. */}
          <PortraitOnly />
        </div>
      </ThemeProvider>
    </BrowserRouter>
  );
}
