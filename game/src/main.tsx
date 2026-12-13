import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { App } from './App';
import { adoptChildHandoff, adoptChildLink, adoptDemoHandoff, dropStaleSession, watchSession } from '@/core/account/auth/useAuthStore';
import { keepWizardLinks } from '@/core/app/childWizardLinks';
import { rememberSource } from '@/core/app/attribution';
import { rememberAdClick } from '@/core/app/adClick';
import { keepGames } from '@/core/app/closedGames';
import { rememberOffer } from '@/core/app/offer';
import { rememberPromo } from '@/core/app/promo';
import { rememberRef } from '@/core/app/referral';
import { rememberMailOffers } from '@/core/app/mailOffers';
import { beginDemo } from '@/core/app/demo';
import { startShots } from '@/core/app/shots';
import { installAnalytics } from '@/core/app/analytics';
import { loadAvailability } from '@/core/app/availability';
import { markPlatform } from '@/core/app/platform';
import { API_ROOT } from '@/core/account/api/client';
import { stampApiInfo } from '@pulsar/platform/browser';
import { getPortal } from '@/core/app/portal';
import { listenForQuickAccess } from '@/core/app/quickAccess';
import '@pulsar/ui/fonts.css';
import '@pulsar/ui/night-sky.css';
import '@pulsar/ui/logo.css';
import '@pulsar/ui/warm-button.css';
import './styles/theme-fonts.css';
import './styles/global.css';

// What the game runs on — the stylesheets ask before the first paint
// (`../docs/architecture/game-code-implementation/browser-support.md`).
markPlatform();
// What API the game works with, on <html> beside the game's own version (docs/architecture/versions.md).
void stampApiInfo(API_ROOT);

// Register all learning modules with the micro-kernel before the UI mounts.
import './games';

// Opened from the parent cabinet as one of the children: sign in before the
// first render, so the login page never flashes.
adoptChildHandoff();
// A demo begun on the site: its sessions arrive in the fragment the same way.
adoptDemoHandoff();
// The activation letters' links: the child's wizard in the cabinet, a child's first game in the child's portal.
const wizardLink = keepWizardLinks();
// Quick access (an icon on the home screen): keep the browser's install prompt
// for when the family says «Add», and open the offer if the address asks for it
// (the cabinet's «add the child's game» arrives with `?quick`).
listenForQuickAccess(getPortal() === 'parent' ? 'parent' : 'kid');
// Signed out, or another account signed in, on the other portal or in another
// tab since this session began: it is over — before anything shows it.
dropStaleSession();
watchSession();

// The channel that brought the visitor (utm_* in the address), kept for the
// moment a parent account is created.
rememberSource();
// A click on a Meta ad (`fbclid`), kept for the sign-up it may lead to (`core/app/adClick.ts`).
rememberAdClick();

// The plan a link offered (the site's window of prices, an owner's link with a promotion code), kept for the
// paywall once the parent has signed in.
rememberOffer();
keepGames(window.location.search);
rememberPromo();
rememberRef();
// The sign-up's «don't want letters», from the site's demo window by its Google button.
rememberMailOffers();

// What is counted goes to the trackers listed in `core/app/analytics/trackers.ts`
// (Google Analytics through our API — never a script of Google's in the game).
installAnalytics();

// Pictures of the game for the site (a dev server only, `core/app/shots.ts`) — before the trial strips the address.
startShots();

// The trial's address only passes the visitor on to the sign-up: nothing else may start, or the app's own
// «no session → login» redirect would overtake that one and land them on the login instead.
const leaving = beginDemo();

// Where the visitor is: what the owner offers there (languages, games), and
// the language of that country — unless they have chosen one.
if (!leaving) void loadAvailability((import.meta.env.VITE_API_URL ?? '').replace(/\/$/, ''));


const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element #root not found');

// A letter's link to a child's first game signs the child in before the first render, as the cabinet's handoff does.
const signedIn = wizardLink.childId && getPortal() !== 'parent' ? adoptChildLink(wizardLink.childId) : Promise.resolve();

if (!leaving) void signedIn.finally(() => createRoot(rootEl).render(
  <StrictMode>
    {/* A device set to reduce motion gets framer-motion's moves as fades too,
        as the stylesheets already do for CSS (`prefers-reduced-motion`). */}
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
));
