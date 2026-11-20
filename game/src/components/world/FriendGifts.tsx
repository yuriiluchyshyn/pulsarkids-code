import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import qrcode from 'qrcode-generator';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useGameLang, useT, useVoiceLang } from '@/core/translator';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useGameStore } from '@/core/child/store/useGameStore';
import { ApiError, referralApi, type GiftView, type ReferralChannel } from '@/core/account/api/client';
import { giftsOf, type FriendGift, type GiftState } from '@/core/child/world/friendGifts';
import type { World } from '@/core/child/world/useWorld';
import { useShowText } from '@/core/app/ui/useUiPrefs';
import { useSound } from '@/core/audio/useSound';
import { useVoiceSpeak } from '@/core/audio/useSpeech';
import { useVoiceStopsOnLeave } from '@/core/audio/voice';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/core/utils/cn';
import { GiftArt } from './art/WorldArt';
import styles from './FriendGifts.module.css';

const BADGE: Record<GiftState, string> = { locked: '🔒✨', invite_sent: '🕊️✉️', ready: '🎁✨', placed: '' };

/** A two-digit multiplication a grown-up does in a second and a child of 4–10 does not (the owner's choice, 2026-11-20). */
function sum(): { a: number; b: number; options: number[] } {
  const pick = () => 12 + Math.floor(Math.random() * 78);
  let a = pick();
  let b = pick();
  while (a % 10 === 0) a = pick();
  while (b % 10 === 0) b = pick();
  const right = a * b;
  const wrong = new Set<number>();
  while (wrong.size < 2) {
    const off = [10, 20, a, b, 100][Math.floor(Math.random() * 5)] * (Math.random() < 0.5 ? -1 : 1);
    if (off !== 0 && right + off > 0) wrong.add(right + off);
  }
  const options = [right, ...wrong].sort(() => Math.random() - 0.5);
  return { a, b, options };
}

/** «Для дорослих»: the step before anything is sent to anyone. A miss brings a new sum, never a word of blame. */
function AdultGate({ onPass }: { onPass: () => void }) {
  const t = useT();
  const [task, setTask] = useState(sum);
  const [missed, setMissed] = useState(false);
  return (
    <div className={styles.step} data-no-read>
      <h3 className={styles.stepTitle}>🔐 {t('gifts.gate.title')}</h3>
      <p className={styles.lead}>{t('gifts.gate.ask', { a: task.a, b: task.b })}</p>
      <div className={styles.options}>
        {task.options.map((n) => (
          <button
            key={`${task.a}-${n}`}
            type="button"
            className={styles.option}
            onClick={() => {
              if (n === task.a * task.b) return onPass();
              setMissed(true);
              setTask(sum());
            }}
          >
            {n}
          </button>
        ))}
      </div>
      {missed && <p className={styles.note}>{t('gifts.gate.again')}</p>}
    </div>
  );
}

/** The grown-ups' step: an email, or quick ways — copy, a messenger, an SMS from their own phone, a QR code. */
function ParentStep({ gift, childName, childId, onSent }: { gift: FriendGift; childName: string; childId: string; onSent: () => void }) {
  const t = useT();
  const lang = useGameLang();
  const token = useAuthStore((s) => s.token);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  /** The link of the quick ways: made once, on the first of them used. */
  const [link, setLink] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const send = async (channel: ReferralChannel, extra: { recipientName?: string; recipientEmail?: string } = {}) => {
    if (!token) throw new Error('no_session');
    const { url } = await referralApi.send(token, { childId, planet: gift.planet, slot: gift.slot, channel, giftName: gift.name, lang, ...extra });
    onSent();
    return url;
  };
  const failed = (err: unknown) => setNote({ ok: false, text: err instanceof ApiError && err.text ? err.text : t('gifts.parent.failed') });
  const message = (url: string) => t('gifts.message', { child: childName, gift: gift.name, url });
  const quickLink = async (channel: ReferralChannel) => {
    if (link) return link;
    const url = await send(channel);
    setLink(url);
    return url;
  };

  const byEmail = async () => {
    setBusy(true);
    setNote(null);
    try {
      await send('email', { recipientName: name.trim() || undefined, recipientEmail: email.trim() });
      setNote({ ok: true, text: t('gifts.parent.sent') });
      setEmail('');
    } catch (err) {
      failed(err);
    } finally {
      setBusy(false);
    }
  };

  const quick = (channel: ReferralChannel, act: (url: string) => void | Promise<void>) => async () => {
    try {
      await act(await quickLink(channel));
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') failed(err);
    }
  };

  return (
    <div className={styles.step}>
      <p className={styles.lead}>{t('gifts.parent.lead', { child: childName, gift: gift.name })}</p>
      <label className={styles.field}>
        {t('gifts.parent.name')}
        <input value={name} maxLength={60} autoComplete="off" onChange={(e) => setName(e.target.value)} />
      </label>
      <label className={styles.field}>
        {t('gifts.parent.email')}
        <input type="email" inputMode="email" value={email} maxLength={200} autoComplete="off" onChange={(e) => setEmail(e.target.value)} />
      </label>
      <Button block icon="✉️" disabled={busy || !email.includes('@')} onClick={() => void byEmail()}>
        {t('gifts.parent.send')}
      </Button>
      {note && <p className={note.ok ? styles.ok : styles.note}>{note.text}</p>}
      <p className={styles.or}>{t('gifts.parent.or')}</p>
      <div className={styles.quick}>
        <Button size="sm" variant="ghost" speak={false} onClick={quick('copy_link', async (url) => {
          await navigator.clipboard.writeText(message(url));
          setCopied(true);
        })}>
          {copied ? t('gifts.parent.copied') : t('gifts.parent.copy')}
        </Button>
        {typeof navigator.share === 'function' && (
          <Button size="sm" variant="ghost" speak={false} onClick={quick('messenger_share', (url) => navigator.share({ title: 'Pulsar Kids', text: message(url) }))}>
            {t('gifts.parent.share')}
          </Button>
        )}
        <Button size="sm" variant="ghost" speak={false} onClick={quick('sms_native', (url) => {
          // From the parents' own phone: its messages app opens with the text in it (no SMS gateway of ours).
          window.location.href = `sms:?&body=${encodeURIComponent(message(url))}`;
        })}>
          {t('gifts.parent.sms')}
        </Button>
        <Button size="sm" variant="ghost" speak={false} onClick={quick('qr', (url) => {
          const code = qrcode(0, 'M');
          code.addData(url);
          code.make();
          setQr(code.createSvgTag({ cellSize: 5, margin: 2, scalable: true }));
        })}>
          {t('gifts.parent.qr')}
        </Button>
      </div>
      {qr && (
        <figure className={styles.qr}>
          {/* The SVG is made here from our own link; nothing of anyone else's goes into it. */}
          <div className={styles.qrCode} dangerouslySetInnerHTML={{ __html: qr }} />
          <figcaption>{t('gifts.parent.qrHint')}</figcaption>
        </figure>
      )}
    </div>
  );
}

type Step = 'child' | 'waiting' | 'gate' | 'parent' | 'ready';

/** The window of one gift: what the child hears, then — past the grown-ups' check — what the parents do. */
function GiftWindow({ gift, view, childName, childId, onClose, onChanged }: {
  gift: FriendGift;
  view: GiftView | undefined;
  childName: string;
  childId: string;
  onClose: () => void;
  onChanged: (gifts: GiftView[] | null) => void;
}) {
  const t = useT();
  const voiceLang = useVoiceLang();
  const vt = useT(voiceLang);
  const said = useMemo(() => giftsOf(gift.planet, voiceLang)[gift.slot - 1], [gift, voiceLang]);
  const speak = useVoiceSpeak('selections');
  const token = useAuthStore((s) => s.token);
  const { playCode } = useSound();
  const state: GiftState = view?.state ?? 'locked';
  const [step, setStep] = useState<Step>(state === 'ready' ? 'ready' : state === 'invite_sent' ? 'waiting' : 'child');
  useVoiceStopsOnLeave();

  const childText =
    step === 'ready'
      ? t('gifts.ready', { gift: gift.name })
      : step === 'waiting'
        ? view?.recipientName
          ? t('gifts.waiting.named', { name: view.recipientName })
          : t('gifts.waiting.plain')
        : t('gifts.ask');

  // Said by itself when the window opens (and again at a tap on the text — Tap-to-Read).
  useEffect(() => {
    if (step === 'ready') speak(vt('gifts.ready', { gift: said.name }), voiceLang);
    else if (step === 'waiting') speak(view?.recipientName ? vt('gifts.waiting.named', { name: view.recipientName }) : vt('gifts.waiting.plain'), voiceLang);
    else if (step === 'child') speak(vt('gifts.ask'), voiceLang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = async () => {
    if (!token) return;
    try {
      const { gifts } = await referralApi.claim(token, childId, gift.planet, gift.slot);
      playCode('SND_SUCCESS');
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 }, scalar: 0.9 });
      speak(vt('gifts.opened', { gift: said.name }), voiceLang);
      onChanged(gifts);
      onClose();
    } catch {
      onChanged(null);
    }
  };

  const grownUps = step === 'gate' || step === 'parent';
  return (
    <Modal open onClose={onClose} title={t('gifts.title')} icon="🎁">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={grownUps ? step : 'child'}
          className={styles.slide}
          // The parents' half slides in from the left (spec v3.0 §2.2): transform only.
          initial={{ x: grownUps ? '-30%' : 0, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '30%', opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          {!grownUps && (
            <div className={styles.step}>
              <GiftArt shape={gift.shape} planet={gift.planetId} className={cn(styles.big, state !== 'ready' && state !== 'placed' && styles.dim)} />
              <p className={styles.giftName}>{gift.name}</p>
              <p className={styles.lead}>{childText}</p>
              {step === 'ready' ? (
                <Button size="lg" block icon="🎁" onClick={() => void open()}>
                  {t('gifts.open')}
                </Button>
              ) : (
                <Button size="lg" block icon={step === 'waiting' ? '🔄' : '💌'} onClick={() => setStep('gate')}>
                  {step === 'waiting' ? t('gifts.again') : t('gifts.share')}
                </Button>
              )}
            </div>
          )}
          {step === 'gate' && <AdultGate onPass={() => setStep('parent')} />}
          {step === 'parent' && <ParentStep gift={gift} childName={childName} childId={childId} onSent={() => onChanged(null)} />}
        </motion.div>
      </AnimatePresence>
    </Modal>
  );
}

/**
 * «Подарунки друзів» (spec v3.0; backend `referral/`; `Docs/architecture/referrals.md`) — right under the planet
 * (the owner's choice, 2026-11-20): its three gifts, each a silhouette until a family the parents invited signs up and makes a child's profile.
 * They are a bonus: nothing on the path or in the solar system waits for them. Not in the trial game (no account).
 */
export function FriendGifts({ world }: { world: World }) {
  const t = useT();
  const lang = useGameLang();
  const showText = useShowText();
  const token = useAuthStore((s) => s.token);
  const childId = useGameStore((s) => s.activeChildId);
  const childName = useGameStore((s) => s.profile.name);
  const speak = useVoiceSpeak('selections');
  const voiceLang = useVoiceLang();
  const vt = useT(voiceLang);
  const { play } = useSound();
  const [views, setViews] = useState<GiftView[]>([]);
  const [chosen, setChosen] = useState<FriendGift | null>(null);
  const [wiggle, setWiggle] = useState<number | null>(null);

  const load = useCallback(() => {
    if (!token || !childId) return;
    referralApi
      .gifts(token, childId)
      .then((a) => setViews(a.gifts))
      .catch(() => undefined);
  }, [token, childId]);
  useEffect(load, [load]);
  // A family may sign up while the child is away: ask again when the page comes back into sight.
  useEffect(() => {
    const again = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', again);
    return () => document.removeEventListener('visibilitychange', again);
  }, [load]);

  if (!token || !childId) return null;
  const gifts = giftsOf(world.planet, lang);
  const viewOf = (gift: FriendGift) => views.find((v) => v.planet === gift.planet && v.slot === gift.slot);

  const tap = (gift: FriendGift) => {
    const state = viewOf(gift)?.state ?? 'locked';
    if (state === 'placed') {
      play('treasure');
      setWiggle(gift.slot);
      window.setTimeout(() => setWiggle(null), 700);
      speak(vt('gifts.placed', { gift: giftsOf(gift.planet, voiceLang)[gift.slot - 1].name }), voiceLang);
      return;
    }
    play('tap');
    setChosen(gift);
  };

  return (
    <section className={styles.card} id="friend-gifts">
      <h2 className={styles.title}>
        <span className="emoji" aria-hidden>
          🎁
        </span>{' '}
        {t('gifts.title')}
      </h2>
      {showText && <p className={styles.hint}>{t('gifts.hint')}</p>}
      <ul className={styles.row}>
        {gifts.map((gift) => {
          const state = viewOf(gift)?.state ?? 'locked';
          return (
            <li key={gift.slot}>
              <button type="button" className={cn(styles.gift, styles[state], wiggle === gift.slot && styles.wiggle)} aria-label={`${gift.name} — ${t(`gifts.state.${state}`)}`} onClick={() => tap(gift)}>
                <GiftArt shape={gift.shape} planet={gift.planetId} className={cn(styles.art, state === 'ready' && 'loop-breathe')} />
                {BADGE[state] && (
                  <span className={cn(styles.badge, 'emoji', state === 'invite_sent' && 'loop-bob')} aria-hidden>
                    {BADGE[state]}
                  </span>
                )}
                {showText && <span className={styles.name}>{gift.name}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {chosen && (
        <GiftWindow
          gift={chosen}
          view={viewOf(chosen)}
          childName={childName}
          childId={childId}
          onClose={() => setChosen(null)}
          onChanged={(fresh) => (fresh ? setViews(fresh) : load())}
        />
      )}
    </section>
  );
}
