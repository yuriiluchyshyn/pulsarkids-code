import { DemoModeBadge } from '@/components/demo/DemoModeBadge';
import { useLang, useT, useVoiceLang } from '@/core/translator';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { useEffect, useMemo, useState } from 'react';
import { GroupFilter } from '@/components/hub/GroupFilter';
import { pathKey } from '@/core/child/progress/path';
import type { GameGroup } from '@/core/game/kernel/types';
import { useHubState } from '@/core/app/ui/useHubState';
import { gameStatus } from '@/core/game/kernel/gameConfig';
import { useLocation, useNavigate } from 'react-router-dom';
import { ProfileBar } from '@/components/hub/ProfileBar';
import { sceneFor } from '@/components/hub/scene/scenes';
import type { HubPlanet } from '@/components/hub/scene/types';
import { GalaxyBackground } from '@/components/hub/GalaxyBackground';
import { TaskGrid } from '@/components/hub/TaskGrid';
import { isClosed, useLimits } from '@/core/account/billing/useLimits';
import { ThemeBrand, hasOwnScenery } from '@/components/theme/ThemeDecor';
import { buildCatalog, filterCatalog, type CatalogEntry } from '@/components/hub/catalog';
import { onOrbit, planetImage, planetOf, planetText } from '@/core/app/hub/planets';
import { useVoiceSpeak } from '@/core/audio/useSpeech';
import { AdventuresSheet } from '@/components/hub/AdventuresSheet';
import { gameState, openingDay, useAvailability, useGalaxies } from '@/core/app/availability';
import { isFreePlay } from '@/core/game/kernel/gameConfig';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { childCountryOf, useGameStore } from '@/core/child/store/useGameStore';
import { CoachTips } from '@/components/coach/CoachTips';
import { DemoBanner } from '@/components/demo/DemoBanner';
import { hubTips } from '@/components/coach/tips';
import { AnalyticsEvent, AnalyticsParam, track, trackOnce } from '@/core/app/analytics';
import { useDemo } from '@/core/app/demo';
import { offerQuickAccess } from '@/core/app/quickAccess';
import { computeScreenTime } from '@/core/child/time/screenTime';
import { rememberHubView, restoreListTop, takeHubView } from '@/core/app/ui/hubView';
import styles from './HubPage.module.css';

/** How long the hub is left alone, once opened, before quick access may be offered. */
const QUICK_ON_HUB_MS = 4000;

const gameId = ({ module, sub }: CatalogEntry) => `${module.id}:${sub.id}`;

/** The child's hub: the profile pill, the planets on their orbit (the theme's scene) and the chosen planet's adventures. */
export function HubPage() {
  const t = useT();
  usePageMeta({ title: t('hub.title') });
  const navigate = useNavigate();
  const theme = useActiveTheme();

  // Remembered across navigation: returning from a game keeps the section.
  const rememberedGalaxy = useHubState((s) => s.galaxyId);
  // The galaxies offered in the visitor's country; a remembered one that has
  // since been put away gives way to the first that is there.
  const availability = useAvailability();
  // Only the galaxies that have a planet on the orbit (`core/app/hub/planets/`), in its order.
  const allGalaxies = useGalaxies();
  const galaxies = useMemo(() => {
    const placed = onOrbit(allGalaxies);
    return placed.length ? placed : allGalaxies;
  }, [allGalaxies]);
  const galaxy = galaxies.find((g) => g.id === rememberedGalaxy) ?? galaxies[0];
  const galaxyId = galaxy.id;
  const setGalaxy = useHubState((s) => s.setGalaxy);
  // What a planet says and does when chosen comes from its file (`core/app/hub/planets/<id>.json`).
  const speak = useVoiceSpeak('selections');
  const voiceLang = useVoiceLang();
  const screenLang = useLang();
  const setGalaxyId = (id: string) => {
    setGalaxy(id);
    speak(planetText(id, 'say', voiceLang), voiceLang);
    track(AnalyticsEvent.GalaxySelect, { [AnalyticsParam.Galaxy]: id });
    const action = planetOf(id)?.onSelect ?? 'adventures';
    if (action !== 'adventures') navigate(action);
  };
  // The planets of the orbit, in their files' order.
  const hubPlanets = useMemo<HubPlanet[]>(
    () =>
      galaxies.map((g) => ({
        id: g.id,
        name: planetText(g.id, 'name', screenLang),
        icon: g.icon,
        soon: !!g.comingSoon,
        image: planetImage(g.id, theme.id),
        scale: planetOf(g.id)?.scale ?? 1,
      })),
    [galaxies, screenLang, theme.id],
  );
  const Scene = sceneFor(theme.id);
  // The adventures' panel: folded under the orbit, or unfolded over it; a new planet folds it.
  // Back from a game: the hub looks as it did when the game was opened — the panel unfolded or not, its list
  // scrolled as it was (`hubView`). With nothing kept (a game opened another way), its card is brought into view.
  // The note is used once and wiped from the history entry at once — a reload of the hub opens at the top.
  const location = useLocation();
  const focusGame = (location.state as { focusGame?: string } | null)?.focusGame;
  const [back] = useState(() => takeHubView(focusGame));
  const [sheetOpen, setSheetOpen] = useState(back?.sheetOpen ?? false);
  useEffect(() => {
    if (!focusGame) return;
    navigate(location.pathname, { replace: true, state: null });
    if (back) {
      restoreListTop(back.listTop);
      return;
    }
    const t = window.setTimeout(() => {
      document.querySelector(`[data-game="${focusGame}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 450);
    // No cleanup: wiping the note re-runs this effect, and the scroll must still happen.
    void t;
  }, [focusGame]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setSheetOpen(false), [galaxyId]);
  // A child in their own game (the trial counts its own start).
  useEffect(() => {
    if (!useDemo.getState().active) trackOnce(AnalyticsEvent.ChildOpen);
  }, []);
  const chosenGroups = useHubState((s) => s.groups[galaxyId]);
  const setGroups = useHubState((s) => s.setGroups);
  const hiddenGames = useGameStore((s) => s.settings.hiddenGames);
  // The child's country: a game of one country's people is named for it, and not shown to a child of another.
  const country = useGameStore(childCountryOf) ?? null;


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
  const limits = useLimits((s) => s.limits);
  const planets = useMemo(() => {
    // The games to play, then those closed in the plan, and at the very end those «soon».
    const soon = (e: CatalogEntry) => gameState(availability, e.module.id, e.sub.id) === 'soon' || gameStatus(e.sub) === 'soon';
    const rank = (e: CatalogEntry) => (soon(e) ? 2 : isClosed(limits, gameId(e)) ? 1 : 0);
    const last = (list: CatalogEntry[]) => [0, 1, 2].flatMap((n) => list.filter((e) => rank(e) === n));
    return last(allPlanets);
  }, [allPlanets, limits, availability]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {!hasOwnScenery(theme.id) && <GalaxyBackground />}
      {/* The top and the orbit fill the screen; the adventures lie in a panel over its bottom. */}
      <div className={`page stack ${styles.hub}`} style={{ position: 'relative', zIndex: 1 }}>
      <ProfileBar />
      <DemoBanner />
      <DemoModeBadge />

      <ThemeBrand />

      {/* Touching the planets while the adventures are unfolded folds them back: the orbit turns as usual. */}
      <div className={styles.stage} data-tip="galaxy" onPointerDown={() => sheetOpen && setSheetOpen(false)}>
        <Scene planets={hubPlanets} selectedId={galaxyId} onSelect={setGalaxyId} />
      </div>

      <AdventuresSheet count={galaxy.comingSoon ? 0 : planets.length} open={sheetOpen} onOpenChange={setSheetOpen}>
      {/* Over the cards, only while the panel is unfolded: the filter or the opening day. Folded, the cards start
          right under the tab, and the panel is as tall on every planet. */}
      {sheetOpen && <div className={styles.filters}>
        {galaxy.comingSoon ? (
          <p className={styles.soonNote}>{galaxy.opens ? t('hub.galaxyOpens', { date: openingDay(galaxy.opens, lang) }) : t('hub.galaxySoon')}</p>
        ) : (
          groups.length > 0 && <GroupFilter groups={groups} value={groupIds} onChange={(ids) => setGroups(galaxyId, ids)} />
        )}
      </div>}
      <TaskGrid
        entries={galaxy.comingSoon ? [] : planets}
        onStart={(entry) => {
          // Two kinds of games: a path opens its ladder first; free play has
          // no levels, so it starts right away.
          rememberHubView(`${entry.module.id}:${entry.sub.id}`, sheetOpen);
          if (isFreePlay(entry.sub)) navigate(`/play/${entry.module.id}/${entry.sub.id}`);
          else navigate(`/path/${entry.module.id}/${entry.sub.id}`);
        }}
      />
      </AdventuresSheet>

      </div>
      {/* First-run guide to the hub's buttons. */}
      <CoachTips tips={tips} enabled />
    </>
  );
}
