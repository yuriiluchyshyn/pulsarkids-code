import type { CSSProperties } from 'react';
import type { ClockAnswer, ClockStep, DialPhase } from '@/core/game/journal/types';
import type { LangCode } from '@/core/language';
import { useT } from '@/core/translator';
import { useSound } from '@/core/audio/useSound';
import { ClockDial, type DialArc, type DialMarker } from '@/components/clock/ClockDial';
import { JournalPicture, JournalPictureIn } from '../JournalPicture';
import styles from '../Journal.module.css';

interface Props {
  step: ClockStep;
  /** Undefined until the child has moved a hand: the face then shows `step.initial`. */
  value: ClockAnswer | undefined;
  onChange: (value: ClockAnswer) => void;
  lang: LangCode;
}

/** The colour of each part of the day on the rim. */
const TONES: Record<DialPhase['tone'], string> = { night: '#1e3a8a', dawn: '#fb923c', day: '#facc15', dusk: '#a855f7' };

const minutes = (t: ClockAnswer) => t.h * 60 + t.m;

/**
 * Set the clock the way the clock at home shows it. The rim is painted by the parts of the
 * morning where the child is (night, dawn, day) with the Moon and the rising Sun beside it,
 * and under the face the time is written out and the part of the day named.
 */
export function ClockStepView({ step, value, onChange, lang }: Props) {
  const t = useT();
  const { play } = useSound();
  const time = value ?? step.initial;
  // A morning clock shows a.m.: the twelve-hour face and the day's hours are the same.
  // Any other clock keeps the half of the day it was in while its hands go round.
  const toAnswer = (h: number, m: number): ClockAnswer => ({ h: step.morning ? h % 12 : (h % 12) + (time.h >= 12 ? 12 : 0), m });
  const day = step.morning ? 720 : 1440;
  const phases = step.phases ?? [];
  const phase = value ? phases.find((p) => minutes(time) >= p.from && minutes(time) < p.to) : undefined;
  const arcs: DialArc[] = phases.map((p) => ({ from: p.from, to: p.to, color: TONES[p.tone] }));
  // A picture at the start of each part of the day — the Moon in the middle of the night.
  const markers: DialMarker[] = phases.map((p) => ({
    at: p.tone === 'night' ? Math.round((p.from + p.to) / 2) : p.from,
    draw: (box) => <JournalPictureIn icon={p.icon} at={box} />,
  }));
  const shift = (by: number) => {
    play('tap');
    const total = (((minutes(time) + by) % day) + day) % day;
    onChange({ h: Math.floor(total / 60), m: total % 60 });
  };
  const written = new Intl.DateTimeFormat(lang, { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, time.h, time.m));

  return (
    <div className={styles.clock}>
      <div className={styles.clockFace}>
        <ClockDial
          className={styles.dialFit}
          value={{ h: time.h % 12, m: time.m }}
          onChange={(next) => onChange(toAnswer(next.h, next.m))}
          arcs={arcs}
          markers={markers}
          label={t('journal.clock', { time: written })}
        />
      </div>
      <div className={styles.clockRead} style={phase ? ({ '--phase': TONES[phase.tone] } as CSSProperties) : undefined}>
        <span className={styles.clockDigits}>{value ? written : '—:—'}</span>
        {phase && (
          <span className={styles.clockPhase}>
            <JournalPicture icon={phase.icon} className={styles.phasePicture} />
            {phase.label}
          </span>
        )}
      </div>
      <div className={styles.clockButtons}>
        {/* Hours and minutes in one row: − name + · − name +. */}
        <span className={styles.clockButtonPair}>
          <button type="button" className={styles.roundTiny} onClick={() => shift(-60)} aria-label={t('journal.hourLess')}>
            −
          </button>
          <span className={styles.clockButtonName}>{t('journal.hours')}</span>
          <button type="button" className={styles.roundTiny} onClick={() => shift(60)} aria-label={t('journal.hourMore')}>
            +
          </button>
        </span>
        <span className={styles.clockButtonPair}>
          <button type="button" className={styles.roundTiny} onClick={() => shift(-step.minuteStep)} aria-label={t('journal.minuteLess')}>
            −
          </button>
          <span className={styles.clockButtonName}>{t('journal.minutes')}</span>
          <button type="button" className={styles.roundTiny} onClick={() => shift(step.minuteStep)} aria-label={t('journal.minuteMore')}>
            +
          </button>
        </span>
      </div>
    </div>
  );
}
