import { ArtIcon } from '@/components/art/ArtIcon';
import { useEffect, useState } from 'react';
import { voice } from '@/core/audio/voice';
import { useSound } from '@/core/audio/useSound';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useT, useVoiceLang } from '@/core/translator';
import {
  chooseQuickAccess,
  closeQuickAccess,
  dismissQuickAccess,
  offerQuickAccess,
  openedAsApp,
  promptInstall,
  quickWay,
  syncQuickAccess,
  touchQuickSession,
  useQuickAccess,
  type QuickAudience,
  type QuickWay,
} from '@/core/app/quickAccess';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { DialogArt, DialogHero } from '@/components/ui/DialogHero';
import { gameFile } from '@/core/app/portal';
import styles from './QuickAccess.module.css';

/** How often a session is kept alive (and, where it offers itself, checked for being due). */
const TICK_MS = 60_000;
/** The sheet speaks a moment after it opens: a page that changes under it (a link that asked for it) would cut the voice. */
const SAY_AFTER_MS = 1200;
/** How long «it is on your screen now» stays before the sheet goes. */
const ADDED_MS = 2600;
/** How long «copied» shows on the button. */
const COPIED_MS = 2000;

type Stage = 'ask' | 'steps' | 'added' | 'already';

/** The steps of each way to add a page by hand (`quick.steps.<way>.s<n>`); the browser's own dialog needs none. */
const STEPS: Record<Exclude<QuickWay, 'prompt'>, readonly ('s1' | 's2' | 's3' | 's4')[]> = {
  ios: ['s1', 's2', 's3'],
  iosChrome: ['s1', 's2', 's3'],
  android: ['s1', 's2', 's3'],
  webview: ['s1', 's2', 's3'],
  desktop: ['s1', 's2', 's3', 's4'],
};

/** Where the icon leads: the child's login (which passes a signed-in child on to the hub), or the cabinet. */
const START: Record<QuickAudience, string> = { kid: '/login', parent: '/parent' };

/**
 * The sheet that offers quick access (`core/app/quickAccess.ts`) — the child's
 * in the child's words and read out, the parents' in theirs. Mounted once per
 * audience; it keeps that audience's session alive while it is mounted, brings
 * this device's answer and the server's together, and with `offerByItself`
 * also opens when it is due (the cabinet: there is no end of a level to wait
 * for there).
 */
export function QuickAccess({ audience, offerByItself = false }: { audience: QuickAudience; offerByItself?: boolean }) {
  const t = useT();
  const voiceLang = useVoiceLang();
  const sayT = useT(voiceLang);
  const { play } = useSound();
  const open = useQuickAccess((s) => s.asked === audience);
  const install = useQuickAccess((s) => s.install);
  const token = useAuthStore((s) => s.token);
  const sessionChild = useAuthStore((s) => s.childId);
  const activeChild = useGameStore((s) => s.activeChildId);
  const childId = sessionChild ?? activeChild;
  const [stage, setStage] = useState<Stage>('ask');
  const [way, setWay] = useState<QuickWay>('desktop');
  const [never, setNever] = useState(false);
  const [copied, setCopied] = useState(false);
  const kid = audience === 'kid';

  // Whose answer it is changes with whoever is signed in — and the child playing.
  useEffect(() => {
    void syncQuickAccess(audience);
  }, [audience, token, childId]);

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== 'visible') return;
      if (offerByItself) offerQuickAccess(audience);
      else touchQuickSession(audience);
    };
    tick();
    const id = window.setInterval(tick, TICK_MS);
    return () => window.clearInterval(id);
  }, [audience, offerByItself]);

  // Every opening starts from the question; the way to add is the one this browser has now.
  useEffect(() => {
    if (!open) return;
    setStage(openedAsApp() ? 'already' : 'ask');
    setWay(quickWay(useQuickAccess.getState().install));
    setNever(false);
    setCopied(false);
  }, [open]);

  // The child hears what the sheet says: the question, then what to ask a grown-up.
  useEffect(() => {
    if (!open || !kid) return;
    const said =
      stage === 'ask'
        ? [sayT('quick.kid.title'), sayT('quick.kid.short')]
        : stage === 'steps'
          ? [sayT('quick.kid.stepsSay')]
          : [sayT(stage === 'added' ? 'quick.kid.added' : 'quick.already')];
    const id = window.setTimeout(() => voice.say(said.join(' '), undefined, voiceLang), stage === 'ask' ? SAY_AFTER_MS : 0);
    return () => window.clearTimeout(id);
  }, [open, stage]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (stage !== 'added') return;
    const id = window.setTimeout(dismissQuickAccess, ADDED_MS);
    return () => window.clearTimeout(id);
  }, [stage]);

  const add = async () => {
    if (way !== 'prompt' || !install) {
      setStage('steps');
      return;
    }
    if (await promptInstall()) {
      chooseQuickAccess(audience, 'added');
      setStage('added');
    } else {
      // The browser's own dialog was put away: its steps are still there to follow by hand.
      setWay(quickWay(null));
      setStage('steps');
    }
  };
  const done = () => {
    voice.stop();
    chooseQuickAccess(audience, 'added');
    dismissQuickAccess();
  };
  // «Not now», ✕ or a tap beside the sheet: put off to the next session — or for good, when «never» is ticked.
  const close = () => {
    voice.stop();
    if (stage === 'ask' || stage === 'steps') {
      if (never) chooseQuickAccess(audience, 'declined');
      else closeQuickAccess(audience);
    }
    dismissQuickAccess();
  };
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(new URL(START[audience], window.location.origin).href);
      play('tap');
      setCopied(true);
      window.setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      /* no clipboard here: the address bar still has it */
    }
  };

  const neverBox = (
    <label className={styles.never}>
      <input type="checkbox" checked={never} onChange={(e) => setNever(e.target.checked)} />
      {t('quick.never')}
    </label>
  );

  return (
    <Modal open={open} onClose={close} icon={kid ? '🚀' : '📲'} title={kid && stage === 'ask' ? undefined : t(kid ? 'quick.kid.title' : 'quick.parent.title')}>
      {/* The child's question: the common window of a child — the game's icon going onto a phone. */}
      {stage === 'ask' && kid && (
        <DialogHero
          art={<DialogArt src={gameFile('dialogs/install.webp')} />}
          title={t('quick.kid.title')}
          text={t('quick.kid.short')}
          action={{ label: t('quick.add'), onClick: () => void add() }}
          second={{ label: t('quick.notNow'), onClick: close }}
          never={{ label: t('quick.never'), checked: never, onChange: setNever }}
        />
      )}
      {stage === 'ask' && !kid && (
        <>
          <p className={styles.text}>{t('quick.parent.text')}</p>
          <div className={styles.actions}>
            <Button block size="lg" icon={<ArtIcon id="star" />} onClick={add}>
              {t('quick.add')}
            </Button>
            <Button block variant="ghost" onClick={close}>
              {t('quick.notNow')}
            </Button>
          </div>
          {neverBox}
        </>
      )}

      {stage === 'steps' && way !== 'prompt' && (
        <>
          {kid && <p className={styles.text}>{t('quick.kid.stepsSay')}</p>}
          <ol className={styles.steps}>
            {STEPS[way].map((step) => (
              <li key={step}>{t(`quick.steps.${way}.${step}` as 'quick.steps.ios.s1')}</li>
            ))}
          </ol>
          <div className={styles.actions}>
            {way === 'desktop' && (
              <Button block variant="accent" icon={copied ? '✅' : '🔗'} onClick={copyLink} silent>
                {t(copied ? 'quick.copied' : 'quick.copy')}
              </Button>
            )}
            <Button block size="lg" icon={<ArtIcon id="check" />} onClick={done}>
              {t('quick.done')}
            </Button>
            <Button block variant="ghost" onClick={close}>
              {t('quick.later')}
            </Button>
          </div>
          {neverBox}
        </>
      )}

      {(stage === 'added' || stage === 'already') && (
        <p className={styles.text}>{t(stage === 'already' ? 'quick.already' : kid ? 'quick.kid.added' : 'quick.parent.added')}</p>
      )}
    </Modal>
  );
}
