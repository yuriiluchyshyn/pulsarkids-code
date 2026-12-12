import { ArtIcon } from '@/components/art/ArtIcon';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { useT } from '@/core/translator';
import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { api, ApiError, type ReadingVerdict } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { openMicrophone, record, type Recording } from '@/core/audio/voiceRecorder';
import { useVoiceSpeak } from '@/core/audio/useSpeech';
import { MIC_ON, useGameStore } from '@/core/child/store/useGameStore';
import type { VoiceReadPayload } from '@/core/game/templates/types';
import { fill } from '@/core/language/fill';
import { cn } from '@/core/utils/cn';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SHAKE, SHAKE_TRANSITION, type LayoutProps } from './parts';
import styles from './VoiceRead.module.css';

type Phase = 'idle' | 'recording' | 'checking';

/** The parts the text is shown in, with how each was read: syllables of a word, words of a sentence, or the whole. */
function partsOf(payload: VoiceReadPayload): string[] {
  if (payload.stage === 'sentence') return payload.display.split(' ');
  if (payload.syllables?.length) return payload.display.includes('-') ? payload.syllables : [payload.display];
  return [payload.display];
}

/**
 * UI_VOICE_READ — «Читайко» (Game Spec & Speech Architecture v1.0): the text shown big; «🎙️ Читати» records the child
 * reading it aloud (it stops by itself when the child falls quiet, or with «✅ Готово»), the server hears it and says
 * which syllable or word came out otherwise — green for the parts read as written, amber for the others. A right
 * reading is answered at once, with no fact after it; silence is «try again», never a mistake.
 *
 * Only with a parent's permission (`MIC_ON`, the cabinet's «Доступність»): without it the mic button opens a window
 * telling the child to go to a parent, and below it — not read aloud — how the parent allows the microphone.
 */
export function VoiceReadLayout({ payload, callbacks, hintActive }: LayoutProps<VoiceReadPayload>) {
  const t = useT();
  // The buttons speak the language being read; the window for the parent, the screen's.
  const tr = useT(payload.readLang);
  const token = useAuthStore((s) => s.token);
  const childId = useGameStore((s) => s.activeChildId);
  const allowed = useGameStore((s) => s.treasures.includes(MIC_ON)) && Boolean(token);
  const say = useVoiceSpeak('taskPrompt');
  const [phase, setPhase] = useState<Phase>('idle');
  const [level, setLevel] = useState(0);
  const [verdict, setVerdict] = useState<ReadingVerdict | null>(null);
  const [note, setNote] = useState('');
  const [gate, setGate] = useState(false);
  const [solved, setSolved] = useState(false);
  const [shake, setShake] = useState(false);
  const recording = useRef<Recording | null>(null);
  const parts = partsOf(payload);

  // Leaving the task stops the microphone.
  useEffect(() => () => recording.current?.stop(), []);

  const tell = (text: string) => {
    setNote(text);
    say(text, payload.readLang);
  };

  const judge = (v: ReadingVerdict) => {
    setVerdict(v);
    if (v.status === 'CORRECT') {
      setSolved(true);
      setNote(payload.said.correct);
      callbacks.onSuccess();
      return;
    }
    if (v.status === 'RETRY_AUDIO') {
      tell(payload.said.again);
      return;
    }
    const miss = v.segments.find((s) => !s.correct);
    const want = miss?.text.toLocaleUpperCase(payload.readLang) ?? '';
    const heard = miss?.heard.toLocaleUpperCase(payload.readLang) ?? '';
    if (payload.stage === 'sentence') tell(fill(payload.said.sentence, { want: miss?.text ?? '' }));
    else if (heard && v.segments.length > 1) tell(fill(payload.said.word, { heard, want }));
    else tell(fill(payload.said.wordShort, { want }));
    setShake(true);
    callbacks.onMistake();
  };

  const start = async () => {
    if (solved || phase !== 'idle') return;
    if (!allowed) {
      setGate(true);
      return;
    }
    setVerdict(null);
    setNote('');
    let stream: MediaStream;
    try {
      stream = await openMicrophone();
    } catch {
      setNote(t('voiceRead.micBlocked'));
      return;
    }
    const rec = record(stream, setLevel);
    recording.current = rec;
    setPhase('recording');
    const blob = await rec.done;
    recording.current = null;
    setLevel(0);
    if (!blob) {
      setPhase('idle');
      tell(payload.said.again);
      return;
    }
    setPhase('checking');
    try {
      const v = await api.evaluateReading(token!, { pcm: blob, expected: payload.expected, stage: payload.stage, syllables: payload.syllables, accepted: payload.accepted, lang: payload.readLang, childId });
      setPhase('idle');
      judge(v);
    } catch (err) {
      setPhase('idle');
      if (err instanceof ApiError && err.code === 'mic_not_allowed') setGate(true);
      else tell(payload.said.failed);
    }
  };

  const stateOf = (i: number): 'right' | 'off' | undefined => {
    if (!verdict || verdict.status === 'RETRY_AUDIO') return undefined;
    const seg = verdict.segments[parts.length === verdict.segments.length ? i : -1];
    if (!seg) return verdict.status === 'CORRECT' ? 'right' : 'off';
    return seg.correct ? 'right' : 'off';
  };

  // The help lights the start: the parts that make up the prefix.
  const prefixParts = (() => {
    if (!hintActive || solved) return 0;
    const joined = payload.hintPrefix.replace(/-/g, '');
    let len = 0;
    for (let i = 0; i < parts.length; i += 1) {
      len += parts[i].replace(/-/g, '').length;
      if (len >= joined.length) return i + 1;
    }
    return parts.length;
  })();

  return (
    <div className="stack">
      <motion.div className={styles.text} animate={shake ? SHAKE : { x: 0 }} transition={SHAKE_TRANSITION} onAnimationComplete={() => setShake(false)} data-stage={payload.stage}>
        {parts.map((part, i) => (
          <span key={i} className={cn(styles.part, stateOf(i) === 'right' && styles.right, stateOf(i) === 'off' && styles.off, i < prefixParts && styles.hint)}>
            {part}
            {payload.stage !== 'sentence' && i < parts.length - 1 && <span className={styles.dash}>-</span>}
          </span>
        ))}
      </motion.div>

      {note && (
        <p className={cn(styles.note, solved && styles.noteRight)} aria-live="polite">
          {note}
        </p>
      )}

      {!solved && (
        <div className={styles.controls}>
          {phase === 'recording' ? (
            <Button size="lg" icon={<ArtIcon id="check" />} block onClick={() => recording.current?.stop()}>
              {tr('voiceRead.done')}
            </Button>
          ) : (
            <button type="button" className={cn(styles.mic, !allowed && styles.micLocked)} onClick={start} disabled={phase === 'checking'} data-no-read>
              <span className={styles.micIcon} aria-hidden>
                {allowed ? <FeatureIcon id="mic" /> : <FeatureIcon id="lock" />}
              </span>
              <span>{phase === 'checking' ? tr('voiceRead.checking') : tr('voiceRead.record')}</span>
            </button>
          )}
          {phase === 'recording' && (
            <div className={styles.wave} aria-label={tr('voiceRead.listening')}>
              {[0.6, 1, 0.8, 1, 0.6].map((k, i) => (
                <span key={i} style={{ transform: `scaleY(${0.25 + Math.min(1, level * k * 1.6)})` }} />
              ))}
            </div>
          )}
        </div>
      )}

      <Modal open={gate} onClose={() => setGate(false)} title={t('voiceRead.gate.title')} icon={<ArtIcon id="mic" />}>
        <div className={styles.gate}>
          <p className={styles.gateChild}>{t('voiceRead.gate.child')}</p>
          {/* For the parent: read with the eyes, never aloud. */}
          <div className={styles.gateParents} data-no-read>
            <h4>{t('voiceRead.gate.parentsTitle')}</h4>
            <ol>
              <li>{t('voiceRead.gate.parents.step1')}</li>
              <li>{t('voiceRead.gate.parents.step2')}</li>
              <li>{t('voiceRead.gate.parents.step3')}</li>
              <li>{t('voiceRead.gate.parents.step4')}</li>
            </ol>
            <p className={styles.gatePrivacy}>{t('voiceRead.gate.privacy')}</p>
          </div>
          <Button size="lg" block onClick={() => setGate(false)}>
            {t('voiceRead.gate.back')}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
