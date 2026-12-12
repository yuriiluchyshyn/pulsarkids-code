import { ArtIcon } from '@/components/art/ArtIcon';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSound } from '@/core/audio/useSound';
import { useGameLang, useT } from '@/core/translator';
import { useTell } from './useTell';
import { useVoiceStopsOnLeave, voice } from '@/core/audio/voice';
import { gameFile } from '@/core/app/portal';
import { perf } from '@/core/app/platform';
import { motion } from '@/core/app/motion';
import { useFrameGap } from '@/core/app/useFrameGap';
import { planetFacts } from '@/core/child/world/planetFacts';
import { moonsOf, type Moon } from '@/core/child/world/moons';
import type { World } from '@/core/child/world/useWorld';
import type { WorldPlanetId } from '@/core/child/world/world';
import { tellFact } from '@/core/game/content/outro';
import { useVoiceSpeak } from '@/core/audio/useSpeech';
import { spoken, written } from '@/core/language';
import { cn } from '@/core/utils/cn';
import { SolarGL, type SolarPick } from './solar/solarGL';
import styles from './SolarSystem.module.css';

interface SolarSystemProps {
  world: World;
  onClose: () => void;
}

/** What is telling about itself in the card at the bottom. */
type Told = { kind: 'planet'; id: WorldPlanetId; fact: string } | { kind: 'moon'; moon: Moon; fact: string };

/**
 * The whole screen for the child's solar system, in 3D: the Sun, the eight planets (the same painted balls
 * as on the planet's page) on their real orbits, each going round at its own pace with its own moons, under
 * twinkling stars and the Milky Way (`solar/solarGL.ts`). One finger turns the system round, two zoom in.
 * A tapped planet is flown up to and tells a story about itself (`PLANET_FACTS`), a new one every time; a
 * tapped moon tells one of its facts. Looking only: building is done on the planet's own page.
 */
export function SolarSystem({ world, onClose }: SolarSystemProps) {
  useVoiceStopsOnLeave();
  const { play } = useSound();
  const t = useT();
  const gameLang = useGameLang();
  const { tell: say, lang: voiceLang } = useTell(world.planet);
  const speakShown = useVoiceSpeak('selections');
  const [told, setTold] = useState<Told | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [failed, setFailed] = useState(false);
  const moonFacts = useRef<Record<string, number>>({});

  const box = useRef<HTMLDivElement>(null);
  const gl = useRef<SolarGL | null>(null);
  /** The latest handler of taps, so the scene (made once) always calls the current one. */
  const onPick = useRef<(pick: SolarPick) => void>(() => {});

  // While it is open the planet page under it rests (`motion.ts`), and it draws only as often as needed.
  useEffect(() => motion.cover(() => box.current), []);
  const gap = useFrameGap(box);
  const gapNow = useRef(gap);
  gapNow.current = gap;
  useEffect(() => gl.current?.pace(gap), [gap]);

  // The page underneath must not scroll while the system covers it.
  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = before;
      voice.stop();
    };
  }, []);

  // The scene is made once; its canvas is made here too, so a second set-up (Strict Mode) gets a fresh one.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const canvas = document.createElement('canvas');
    canvas.className = styles.canvas;
    el.prepend(canvas);
    let scene: SolarGL;
    try {
      scene = new SolarGL(canvas, {
        planets: world.system.map((p) => ({ id: p.id, open: p.open, here: p.planet === world.frontier, moons: moonsOf(p.id) })),
        file: gameFile,
        lite: perf.lite,
        still: !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
        onPick: (pick) => onPick.current(pick),
        onZoomed: setZoomed,
      });
    } catch {
      canvas.remove();
      setFailed(true);
      return;
    }
    const measure = () => scene.resize(el.clientWidth, el.clientHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    gl.current = scene;
    scene.pace(gapNow.current);
    scene.start();
    return () => {
      observer.disconnect();
      scene.dispose();
      canvas.remove();
      gl.current = null;
    };
    // The system's planets do not change while it is open.
  }, []);

  const nameOf = (id: WorldPlanetId) => world.system.find((p) => p.id === id)?.name ?? '';

  /** The planet's next story, shown and read out; its pool comes round only after all twenty. */
  const tellPlanet = (id: WorldPlanetId) => {
    // The voice tells the same story in its own language: the same place in its own
    // list. A story of the screen's language alone (`own`) is not told then —
    // unless nothing else is left, and then it is read in the screen's language.
    const next = tellFact(planetFacts(id, gameLang), voiceLang === gameLang ? undefined : planetFacts(id, voiceLang));
    if (!next) return;
    setTold({ kind: 'planet', id, fact: written(next.text) });
    const { said } = next;
    if (said !== undefined) say((_, words) => `${words.system.find((p) => p.id === id)?.name ?? ''}. ${spoken(said)}`);
    else speakShown(`${nameOf(id)}. ${spoken(next.text)}`, gameLang);
  };

  /** One of the moon's facts, a new one each time. */
  const tellMoon = (m: Moon) => {
    const n = moonFacts.current[m.id] ?? 0;
    moonFacts.current[m.id] = n + 1;
    const shown = m.words[gameLang];
    const heard = m.words[voiceLang];
    setTold({ kind: 'moon', moon: m, fact: shown.facts[n % shown.facts.length] });
    say(() => `${heard.name}, ${heard.of}. ${heard.facts[n % heard.facts.length]}`);
  };

  onPick.current = (pick) => {
    play('tap');
    if (pick.kind === 'sun') {
      say((vt) => vt(world.sunReached ? 'world.sun.reached' : 'world.sun.goal'));
      return;
    }
    if (pick.kind === 'moon') {
      tellMoon(pick.moon);
      return;
    }
    gl.current?.flyTo(pick.id);
    tellPlanet(pick.id);
  };

  const teller = told?.kind === 'planet' ? world.system.find((p) => p.id === told.id) : undefined;

  return createPortal(
    <div className={cn(styles.space, 'modal-layer')} ref={box} role="dialog" aria-label={t('world.system.label')}>
      {failed && (
        <ul className={styles.plain}>
          {world.system.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => {
                  play('tap');
                  tellPlanet(p.id);
                }}
              >
                {p.name}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className={styles.buttons}>
        <button
          type="button"
          onClick={() => {
            play('tap');
            onClose();
          }}
          aria-label={t('world.system.close')}
        >
          ✕
        </button>
        <button type="button" onClick={() => gl.current?.zoom(1 / 1.5)} aria-label={t('world.system.zoomIn')}>
          ＋
        </button>
        <button type="button" onClick={() => gl.current?.zoom(1.5)} aria-label={t('world.system.zoomOut')}>
          －
        </button>
        <button
          type="button"
          className={cn(!zoomed && styles.off)}
          disabled={!zoomed}
          onClick={() => {
            play('tap');
            voice.stop();
            setTold(null);
            gl.current?.showAll();
          }}
          aria-label={t('world.system.showAll')}
        >
          <ArtIcon id="sun" />
        </button>
      </div>

      {told && (
        <div className={styles.story}>
          <button
            type="button"
            className={styles.storyClose}
            onClick={() => {
              play('tap');
              voice.stop();
              setTold(null);
            }}
            aria-label={t('world.system.closeStory')}
          >
            ✕
          </button>
          <div className={styles.storyHead}>
            <h2>{told.kind === 'planet' ? (teller?.name ?? '') : told.moon.words[gameLang].name}</h2>
            <span>
              {told.kind === 'moon'
                ? told.moon.words[gameLang].of
                : teller?.open
                  ? t('world.system.builtOf', { have: teller.items.filter((s) => s.status === 'owned').length, total: teller.items.length })
                  : t('world.system.notReached')}
            </span>
          </div>
          <p aria-live="polite">{told.fact}</p>
          <button
            type="button"
            onClick={() => {
              play('tap');
              if (told.kind === 'planet') tellPlanet(told.id);
              else tellMoon(told.moon);
            }}
          >
            {t('world.system.more')}
          </button>
        </div>
      )}
    </div>,
    document.body,
  );
}
