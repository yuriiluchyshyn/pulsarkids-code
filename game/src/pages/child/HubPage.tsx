import { DemoModeBadge } from '@/components/demo/DemoModeBadge';
import { useLang, useT } from '@/core/translator';
import { GalaxyIcon } from '@/components/ui/GalaxyIcon';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { StarFilter } from '@/components/hub/StarFilter';
import { GroupFilter } from '@/components/hub/GroupFilter';
import { pathKey } from '@/core/child/progress/path';
import type { GameGroup } from '@/core/game/kernel/types';
import { useHubState } from '@/core/app/ui/useHubState';
import { difficultyRange, gameStatus } from '@/core/game/kernel/gameConfig';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ProfileBar } from '@/components/hub/ProfileBar';
import { GalaxyPicker } from '@/components/hub/GalaxyPicker';
import { GalaxyBackground } from '@/components/hub/GalaxyBackground';
import { TaskGrid } from '@/components/hub/TaskGrid';
import { isClosed, useLimits } from '@/core/account/billing/useLimits';
import { ThemeBrand, hasOwnScenery } from '@/components/theme/ThemeDecor';
import { PathModal } from '@/components/hub/PathModal';
import { buildCatalog, filterCatalog, type CatalogEntry } from '@/components/hub/catalog';
import { galaxyKey } from '@/core/game/galaxies';
import { gameState, openingDay, useAvailability, useGalaxies } from '@/core/app/availability';
import { isFreePlay } from '@/core/game/kernel/gameConfig';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { childCountryOf, useGameStore } from '@/core/child/store/useGameStore';
import { useShowText } from '@/core/app/ui/useUiPrefs';
import { CoachTips } from '@/components/coach/CoachTips';
import { DemoBanner } from '@/components/demo/DemoBanner';
import { hubTips } from '@/components/coach/tips';
import { AnalyticsEvent, AnalyticsParam, track, trackOnce } from '@/core/app/analytics';
import { useDemo } from '@/core/app/demo';
import { offerQuickAccess } from '@/core/app/quickAccess';
import { computeScreenTime } from '@/core/child/time/screenTime';
import styles from './HubPage.module.css';

/** How long the hub is left alone, once opened, before quick access may be offered. */
const QUICK_ON_HUB_MS = 4000;

const gameId = ({ module, sub }: CatalogEntry) => `${module.id}:${sub.id}`;

/** The adventure "shop window": profile, galaxy picker, planets and path. */
export function HubPage() {
  const t = useT();
  usePageMeta({ title: t('hub.title') });
  const navigate = useNavigate();
  const theme = useActiveTheme();
  const profile = useGameStore((s) => s.profile);
  const showText = useShowText();

  // Remembered across navigation: returning from a game keeps the section.
  const rememberedGalaxy = useHubState((s) => s.galaxyId);
  // The galaxies offered in the visitor's country; a remembered one that has
  // since been put away gives way to the first that is there.
  const availability = useAvailability();
  const galaxies = useGalaxies();
  const galaxy = galaxies.find((g) => g.id === rememberedGalaxy) ?? galaxies[0];
  const galaxyId = galaxy.id;
  const setGalaxy = useHubState((s) => s.setGalaxy);
  const setGalaxyId = (id: string) => {
    setGalaxy(id);
    track(AnalyticsEvent.GalaxySelect, { [AnalyticsParam.Galaxy]: id });
  };
  // A child in their own game (the trial counts its own start).
  useEffect(() => {
    if (!useDemo.getState().active) trackOnce(AnalyticsEvent.ChildOpen);
  }, []);
  const stars = useHubState((s) => s.stars);
  const setStars = useHubState((s) => s.setStars);
  const chosenGroups = useHubState((s) => s.groups[galaxyId]);
  const setGroups = useHubState((s) => s.setGroups);
  const hiddenGames = useGameStore((s) => s.settings.hiddenGames);
  // The child's country: a game of one country's people is named for it, and not shown to a child of another.
  const country = useGameStore(childCountryOf) ?? null;
  const [pathEntry, setPathEntry] = useState<CatalogEntry | null>(null);

  // Back from a game: bring its card into view (the cards fly in first). The
  // note is used once and wiped from the history entry at once — a reload of
  // the hub must open at the top, not jump to the game played last.
  const location = useLocation();
  const focusGame = (location.state as { focusGame?: string } | null)?.focusGame;
  useEffect(() => {
    if (!focusGame) return;
    navigate(location.pathname, { replace: true, state: null });
    const t = window.setTimeout(() => {
      document.querySelector(`[data-game="${focusGame}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 450);
    // No cleanup: wiping the note re-runs this effect, and the scroll must still happen.
    void t;
  }, [focusGame]); // eslint-disable-line react-hooks/exhaustive-deps

  // Quick access (an icon on the home screen), if it is due: the hub is a quiet
  // moment too — a child whose tank runs dry mid-level never reaches a win
  // screen to be asked on. Not in the trial, and not over a rest.
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (useDemo.getState().active) return;
      const { settings, screenTime } = useGameStore.getState();
      if (computeScreenTime(settings.timeControl, screenTime, Date.now()).inCooldown) return;
      offerQuickAccess('kid');
    }, QUICK_ON_HUB_MS);
    return () => window.clearTimeout(id);
  }, []);

  const tips = useMemo(() => hubTips(), []);
  const lang = useLang();
  const catalog = useMemo(() => buildCatalog(lang, country), [lang, country]);
  // "Planets" = the galaxy's adventures (module sub-categories) — without the
  // games the parent has put away for this child, and those the owner does
  // not offer here.
  const galaxyPlanets = useMemo(() => {
    if (!galaxy.moduleId) return [];
    const hidden = new Set(hiddenGames);
    return filterCatalog(catalog, { subjectId: galaxy.moduleId }).filter(({ module, sub }) => !hidden.has(pathKey(module.id, sub.id)) && gameState(availability, module.id, sub.id) !== 'hidden');
  }, [catalog, galaxy.moduleId, hiddenGames, availability]);
  // A galaxy whose games come in sets (languages) can be narrowed to some of
  // them. A remembered set that no longer exists is simply not counted.
  const groups = useMemo(() => {
    const seen = new Map<string, GameGroup>();
    for (const { sub } of galaxyPlanets) if (sub.group && !seen.has(sub.group.id)) seen.set(sub.group.id, sub.group);
    return seen.size >= 2 ? [...seen.values()] : [];
  }, [galaxyPlanets]);
  const groupIds = useMemo(() => (Array.isArray(chosenGroups) ? chosenGroups.filter((id) => groups.some((g) => g.id === id)) : []), [chosenGroups, groups]);
  const allPlanets = useMemo(
    () => (groupIds.length > 0 ? galaxyPlanets.filter((entry) => entry.sub.group && groupIds.includes(entry.sub.group.id)) : galaxyPlanets),
    [galaxyPlanets, groupIds],
  );
  // Star filter SORTS, it never hides: games of the chosen level come first,
  // the rest follow dimmed (still playable). A game spanning ★–★★★ matches
  // every level in its range — but one that STARTS at the chosen level goes
  // ahead of one that only grows into it. Where most games span a range
  // (math), picking a level would otherwise change nothing on the screen.
  const matchesStars = (entry: CatalogEntry) => {
    if (stars === null) return true;
    const [min, max] = difficultyRange(entry.sub);
    return stars >= min && stars <= max;
  };
  const limits = useLimits((s) => s.limits);
  const planets = useMemo(() => {
    // Whatever the filter: the games to play, then those closed in the plan, and at the very end those «soon».
    const soon = (e: CatalogEntry) => gameState(availability, e.module.id, e.sub.id) === 'soon' || gameStatus(e.sub) === 'soon';
    const rank = (e: CatalogEntry) => (soon(e) ? 2 : isClosed(limits, gameId(e)) ? 1 : 0);
    const last = (list: CatalogEntry[]) => [0, 1, 2].flatMap((n) => list.filter((e) => rank(e) === n));
    if (stars === null) return last(allPlanets);
    const below = (entry: CatalogEntry) => stars - difficultyRange(entry.sub)[0];
    return last([
      ...allPlanets.filter(matchesStars).sort((a, b) => below(a) - below(b)),
      ...allPlanets.filter((e) => !matchesStars(e)),
    ]);
  }, [allPlanets, stars, limits, availability]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {!hasOwnScenery(theme.id) && <GalaxyBackground galaxyId={galaxyId} />}
      <div className="page stack" style={{ position: 'relative', zIndex: 1 }}>
      <ProfileBar />
      <DemoBanner />
      <DemoModeBadge />

      <ThemeBrand />

      {/* The greeting first — the adventure begins with it; then where to fly (the galaxy). */}
      <motion.header
        className={styles.hero}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <span
          className={`${styles.heroMascot} emoji loop-sway`}
          style={{ '--loop-y': '-6px', '--loop-rot': '4deg' } as CSSProperties}
          aria-hidden
        >
          {theme.mascot.emoji}
        </span>
        <p className={styles.heroSub}>
          {showText ? t('hub.hello', { name: profile.name }) : t('hub.title')}
        </p>
      </motion.header>

      <div data-tip="galaxy">
        <GalaxyPicker galaxyId={galaxyId} onChange={setGalaxyId} />
      </div>


      {galaxy.comingSoon ? (
        <motion.div
          className={styles.comingSoon}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <span
            className={`${styles.comingSoonIcon} loop-bob`}
            style={{ '--loop': '2.4s', '--loop-y': '-8px' } as CSSProperties}
            aria-hidden
          >
            <GalaxyIcon id={galaxy.id} emoji={galaxy.icon} />
          </span>
          <h2 className={styles.comingSoonTitle}>{t('hub.galaxyTitle', { name: t(galaxyKey(galaxy.id)) })}</h2>
          <p className={styles.comingSoonText}>{galaxy.opens ? t('hub.galaxyOpens', { date: openingDay(galaxy.opens, lang) }) : t('hub.galaxySoon')}</p>
        </motion.div>
      ) : (
        <>
        {/* Small and to the right: the first game should start mid-screen, not below a wall of filters. */}
        <div className={styles.filters}>
          {groups.length > 0 && <GroupFilter groups={groups} value={groupIds} onChange={(ids) => setGroups(galaxyId, ids)} />}
          <div data-tip="stars" className={styles.stars}>
            <StarFilter value={stars} onChange={setStars} />
          </div>
        </div>
        <TaskGrid
          entries={planets}
          isDimmed={(entry) => !matchesStars(entry)}
          onStart={(entry) => {
            // Two kinds of games: a path opens its ladder first; free play has
            // no levels, so it starts right away.
            if (isFreePlay(entry.sub)) navigate(`/play/${entry.module.id}/${entry.sub.id}`);
            else setPathEntry(entry);
          }}
        />
        </>
      )}

      <PathModal
        entry={pathEntry}
        onClose={() => setPathEntry(null)}
        onPlay={(entry, step) => {
          setPathEntry(null);
          navigate(`/play/${entry.module.id}/${entry.sub.id}?step=${step}`);
        }}
      />
      </div>
      {/* First-run guide to the hub's buttons; held back while the path is open. */}
      <CoachTips tips={tips} enabled={pathEntry === null} />
    </>
  );
}
