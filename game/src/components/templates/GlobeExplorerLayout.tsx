import { useT } from '@/core/translator';
import { motion } from 'framer-motion';
import { useState } from 'react';
import type { GlobeExplorerPayload } from '@/core/game/templates/types';
import { EarthGlobe, type GlobeGlow } from '@/components/globe/EarthGlobe';
import { saidOf } from '@/core/game/kernel/types';
import { openingView, type GlobeWater } from '@/core/game/templates/globeMath';
import { SHAKE, SHAKE_TRANSITION, type LayoutProps } from './parts';

/**
 * The rung of the ladder on which the globe shows the place itself (index from 0). The rungs before it are words —
 * what kind of water it is and whose shores it washes, then the first letter of its name (when the task did not
 * say it) — so the child thinks first; only the last rung turns the globe there, zooms in on a small water, lights
 * the waters around and makes the target glow (the owner, 2026-11-21: «перша підказка одразу повертала глобус»).
 */
const SHOW_RUNG = 2;

/** The waters a tap can mean, by what the question is about: on a question about oceans no river or lake answers. */
const TAPPABLE: Record<GlobeExplorerPayload['layer'], readonly GlobeWater['kind'][]> = {
  oceans: ['ocean', 'sea', 'gulf', 'strait'],
  seas: ['ocean', 'sea', 'gulf', 'strait'],
  rivers: ['river'],
  lakes: ['lake'],
};

/**
 * UI_GLOBE_EXPLORER — «Водойми»: a question about the Earth's waters on the shared globe (`components/globe/EarthGlobe`).
 * The globe shows what the question is about: the borders and names of the oceans for a question about oceans, of the
 * great seas around for one about seas, the rivers or the lakes around (opening close up on them) for one about rivers
 * or lakes. A tap on a water answers — only a water of the kind asked about (`TAPPABLE`): the right one glows gold,
 * another shakes the board, shows its name for a moment and is named aloud before any help. The hints are the task's words (`payload.hints`, said by the help) and, on `SHOW_RUNG`, the globe itself.
 */
export function GlobeExplorerLayout({ task, payload, callbacks, hintRung = -1 }: LayoutProps<GlobeExplorerPayload>) {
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
          start={payload.start ? { focus: payload.start.focus, zoom: payload.start.zoom } : { view: openingView(payload.focus), zoom: 1 }}
          flight={hintRung >= SHOW_RUNG ? { key: hintRung, focus: payload.focus, zoom: payload.zoom } : null}
          oceansOnly={payload.layer === 'oceans'}
          tappable={TAPPABLE[payload.layer]}
          onTap={(hit) => {
            if (solved || !hit) return;
            if (hit === payload.targetId) {
              setSolved(true);
              callbacks.onSuccess();
              return;
            }
            setMissed(hit);
            setShake(true);
            window.setTimeout(() => setMissed(null), 2200);
            // Named aloud first — «Це Тихий океан. Шукаймо далі!» — in the words the task is said in.
            const said = saidOf(task).payload as GlobeExplorerPayload;
            callbacks.onMistake({ chosen: said.names?.[hit] ?? payload.names[hit] });
          }}
        />
      </motion.div>
    </div>
  );
}
