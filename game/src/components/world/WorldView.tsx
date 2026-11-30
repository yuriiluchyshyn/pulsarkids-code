import { FeatureIcon } from '@/components/ui/FeatureIcon';
import confetti from 'canvas-confetti';
import { useState } from 'react';
import { useShowText } from '@/core/app/ui/useUiPrefs';
import { KEY } from '@/core/child/world/stations';
import { PlanetView } from './PlanetView';
import { FriendGifts } from './FriendGifts';
import { useWorld, type StationState, type World } from '@/core/child/world/useWorld';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useVoiceStopsOnLeave, voice } from '@/core/audio/voice';
import { cn } from '@/core/utils/cn';
import { useT, type T } from '@/core/translator';
import { useTell } from './useTell';
import { SpeakButton } from '@/components/templates/SpeakButton';
import { useSound } from '@/core/audio/useSound';
import { CreatureArt, ThingArt } from './art/WorldArt';
import styles from './WorldView.module.css';

/**
 * The stations of knowledge of the planet being looked at. Tapping one reads
 * out what it is and what it costs; one the child has keys for then shows the
 * button that opens it.
 */
function Stations({ world }: { world: World }) {
  const showText = useShowText();
  const t = useT();
  const { tell } = useTell(world.planet);
  const { play } = useSound();
  const open = useGameStore((s) => s.openStation);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { stations, keys, needs } = world;

  /** What is read out about a station — made from the voice's own words (see `useTell`). */
  const describe = (state: StationState) => (vt: T, said: World): string => {
    const { cost, status, missing } = state;
    const { name, about } = said.stations.find((other) => other.station.id === state.station.id)?.station ?? state.station;
    if (status === 'open') return vt('world.station.open', { name, about });
    if (!world.open) return vt('world.station.closedPlanet', { name, about });
    const price = vt('world.station.price', { count: cost });
    return vt(status === 'saving' ? 'world.station.saving' : 'world.station.ready', { name, about, price, missing });
  };

  const select = (state: StationState) => {
    play('tap');
    setSelectedId(state.station.id);
    tell(describe(state));
  };

  const unlock = (state: StationState) => {
    if (!open(state.station.id, world.planet)) return;
    // Whatever was being said about the price is no longer true.
    voice.stop();
    setSelectedId(null);
    play('treasure');
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 }, scalar: 0.9 });
    window.setTimeout(() => tell((vt, said) => vt('world.station.opened', { name: said.stations.find((other) => other.station.id === state.station.id)?.station.name ?? state.station.name })), 500);
  };

  return (
    <section className={styles.card} id="world-stations">
      <h2 className={styles.title}>
        <span className="emoji" aria-hidden>
          🛰️
        </span>{' '}
        {t('world.stations.title')}
        <span className={styles.count}>
          {needs.stations.have} / {needs.stations.need}
        </span>
        <button
          type="button"
          className={styles.keys}
          aria-label={t('world.keys.label', { count: keys })}
          onClick={() => {
            play('tap');
            tell((vt) => vt('world.keys.about', { count: keys }));
          }}
        >
          <span className="emoji" aria-hidden>
            {KEY}
          </span>{' '}
          {keys}
        </button>
      </h2>
      {showText && (
        <p className={styles.hint}>
          {world.open
            ? t('world.stations.hint', { key: KEY, planet: world.planetName, need: needs.stations.need })
            : // A planet not reached yet: its stations wait, and nothing here can be opened.
              t('world.stations.closed', { planet: world.planetName, frontier: world.system[world.frontier - 1].name })}
        </p>
      )}
      <ul className={styles.stations}>
        {stations.map((state) => {
          const { station, cost, status } = state;
          const ready = world.open && status === 'affordable';
          return (
            <li key={station.id} className={cn(styles.station, status === 'open' && styles.built, status !== 'open' && !ready && styles.locked, ready && styles.ready)}>
              <button type="button" className={styles.stationFace} aria-label={station.name} onClick={() => select(state)}>
                <ThingArt shape="station" planet={station.planet} glyph={station.glyph} className={styles.stationEmoji} />
                {showText && <span className={styles.stationName}>{station.name}</span>}
                <span className={styles.stationPrice}>{status === 'open' ? '✓' : !world.open ? <FeatureIcon id="lock" /> : `${cost} ${KEY}`}</span>
              </button>
              {ready && selectedId === station.id && (
                // The price is on the card just above: with words the button says only «Open» and its 🔊 (no 🗝 —
                // it pushed the speaker out of the button on a phone); without words it is the price itself.
                <button type="button" className={styles.stationOpen} onClick={() => unlock(state)}>
                  <span className="emoji" aria-hidden>
                    🔓
                  </span>
                  {showText ? (
                    <>
                      <span className={styles.stationOpenText}>{t('world.station.unlock')}</span>
                      <SpeakButton text={t('world.station.unlock')} />
                    </>
                  ) : (
                    <span>
                      {cost} {KEY}
                    </span>
                  )}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * «Мій світ» — the world the child builds by learning: the planet (artifacts
 * exchanged for its own buildings, ending in its grand build), the stations of
 * knowledge (opened with keys of knowledge, earned in any game) and the
 * residents every finished level brings.
 */
export function WorldView() {
  useVoiceStopsOnLeave();
  const showText = useShowText();
  // The planet being looked at; by default the furthest one reached.
  const [planet, setPlanet] = useState<number | undefined>(undefined);
  const world = useWorld(planet);
  const { residents, residentKinds } = world;
  const t = useT();
  const { tell } = useTell(world.planet);
  const { play } = useSound();
  /** Tap a picture to hear what it is (the caption may be hidden or unreadable yet). */
  const say = (make: (vt: T, said: World) => string) => () => {
    play('tap');
    tell(make);
  };
  const missingKinds = residentKinds.filter((kind) => !residents.some((group) => group.resident.kind === kind.kind)).length;

  return (
    <div className="stack">
      {/* ---- The planet: exchange artifacts for buildings and decorations ---- */}
      <PlanetView world={world} onPlanet={setPlanet} />

      {/* ---- «Подарунки друзів»: three gifts of the planet, opened by invitations — right under the planet ---- */}
      <FriendGifts world={world} />

      {/* ---- Stations of knowledge: exchange keys of knowledge ---- */}
      <Stations world={world} />

      {/* ---- Residents: one for every level finished ---- */}
      <section className={styles.card}>
        <h2 className={styles.title}>
          <span className="emoji" aria-hidden>
            🏡
          </span>{' '}
          {t('world.residents.title')}
          <span className={styles.count}>{world.residentCount}</span>
        </h2>
        {showText && <p className={styles.hint}>{t(world.open ? 'world.residents.hint' : 'world.residents.closed', { planet: world.planetName })}</p>}
        <ul className={styles.residents}>
          {residents.map((group) => {
            const id = `${group.resident.kind}${group.big ? ':big' : ''}`;
            const named = (vt: T, said: World) => {
              const name = said.residents.find((other) => other.resident.kind === group.resident.kind)?.resident.name ?? group.resident.name;
              return vt(group.big ? 'world.residents.sayBig' : 'world.residents.say', { name, count: group.count });
            };
            return (
              <li key={id} className={styles.resident} aria-label={named(t, world)} role="button" tabIndex={0} onClick={say(named)}>
                <CreatureArt look={group.resident.look} big={group.big} className={styles.residentEmoji} />
                <span className={styles.residentCount}>×{group.count}</span>
                {showText && <span className={styles.residentName}>{group.resident.name}</span>}
              </li>
            );
          })}
          {/* Who else may come is a surprise: one mystery guest stands for every kind not here yet. */}
          {missingKinds > 0 && (
            <li
              className={cn(styles.resident, styles.locked)}
              aria-label={t('world.residents.coming')}
              role="button"
              tabIndex={0}
              onClick={say((vt) => vt('world.residents.comingSay'))}
            >
              <span className={cn(styles.residentEmoji, 'emoji')} aria-hidden>
                ❔
              </span>
              {showText && <span className={styles.residentName}>…</span>}
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}
