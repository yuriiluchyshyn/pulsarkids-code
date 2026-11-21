import { useT } from '@/core/translator';
import { motion } from 'framer-motion';
import { useState } from 'react';
import type { GlobeExplorerPayload } from '@/core/game/templates/types';
import { EarthGlobe, type GlobeGlow } from '@/components/globe/EarthGlobe';
import { SHAKE, SHAKE_TRANSITION, type LayoutProps } from './parts';

/**
 * The rung of the ladder on which the globe shows the place itself (index from 0). The rungs before it are words —
 * what kind of water it is and whose shores it washes, then the first letter of its name (when the task did not
 * say it) — so the child thinks first; only the last rung turns the globe there, zooms in on a small water, lights
 * the waters around and makes the target glow (the owner, 2026-11-21: «перша підказка одразу повертала глобус»).
 */
const SHOW_RUNG = 2;

/**
 * UI_GLOBE_EXPLORER — «Водойми»: a question about the Earth's waters on the shared globe (`components/globe/EarthGlobe`).
 * The globe shows what the question is about: the borders and names of the oceans for a question about oceans, of the
 * great seas around for one about seas, the rivers or the lakes around (opening close up on them) for one about rivers
 * or lakes. A tap on a water answers: the right one glows gold, another shakes the board and shows its name for a
 * moment. The hints are the task's words (`payload.hints`, said by the help) and, on `SHOW_RUNG`, the globe itself.
 */
export function GlobeExplorerLayout({ payload, callbacks, hintRung = -1 }: LayoutProps<GlobeExplorerPayload>) {
  const t = useT();
  const [solved, setSolved] = useState(false);
  const [missed, setMissed] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const showing = hintRung >= SHOW_RUNG && !solved;

  const glows: GlobeGlow[] = [
    ...(solved ? [{ id: payload.targetId, colour: '#facc15', width: 4 }] : []),
    ...(showing ? [{ id: payload.targetId, colour: 'rgba(250, 204, 21, 0.9)', width: 5, pulse: true }] : []),
    ...(missed ? [{ id: missed, colour: '#f87171', width: 3 }] : []),
  ];

  return (
    <div className="stack">
      <motion.div style={{ display: 'flex', justifyContent: 'center' }} animate={shake ? SHAKE : { x: 0 }} transition={SHAKE_TRANSITION} onAnimationComplete={() => setShake(false)}>
        <EarthGlobe
          label={t('tpl.globe')}
          layer={payload.layer}
          names={payload.names}
          labels={payload.labels}
          lit={showing ? payload.near : []}
          glows={glows}
          start={payload.start ? { focus: payload.start.focus, zoom: payload.start.zoom } : { view: { lon: payload.focus[0] + 70, lat: 15 }, zoom: 1 }}
          flight={hintRung >= SHOW_RUNG ? { key: hintRung, focus: payload.focus, zoom: payload.zoom } : null}
          oceansOnly={payload.layer === 'oceans'}
          onTap={(hit) => {
            if (solved || !hit) return;
            if (hit === payload.targetId) {
              setSolved(true);
              callbacks.onSuccess();
              return;
            }
            setMissed(hit);
            setShake(true);
            window.setTimeout(() => setMissed(null), 1400);
            callbacks.onMistake();
          }}
        />
      </motion.div>
    </div>
  );
}
