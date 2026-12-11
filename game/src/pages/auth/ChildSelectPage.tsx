import { ArtIcon } from '@/components/art/ArtIcon';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { useLang, useT } from '@/core/translator';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { api, ApiError, type Player } from '@/core/account/api/client';
import { saveState } from '@/core/account/sync/saveState';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { endDemo, useDemo } from '@/core/app/demo';
import { themeOf } from '@/core/theme/localTheme';
import type { ThemeId } from '@/core/theme/theme.types';
import { useSound } from '@/core/audio/useSound';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { GenderIcon } from '@/components/ui/GenderIcon';
import styles from './ChildSelectPage.module.css';

const PIN_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '✓', '0', '⌫'];
/** A code is three or four digits: at four it goes by itself, at three — with ✓. */
const PIN_MIN = 3;
const PIN_MAX = 4;

/**
 * Child portal entry (Tech Spec v2.1 US-1/FR-AUTH-04): pick your face, then tap
 * your simple PIN. Low-text and tappable — a pre-reader logs in alone. The
 * parent sets names, nicknames and PINs in the parent portal; the code is checked
 * by the server, which never sends it. On a computer it can be typed on the
 * keyboard too.
 */
export function ChildSelectPage() {
  const t = useT();
  const lang = useLang();
  usePageMeta({ title: t('who.title') });
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  const playAs = useAuthStore((s) => s.playAs);
  const [children, setChildren] = useState<Player[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const setActiveChild = useGameStore((s) => s.setActiveChild);
  const logout = useAuthStore((s) => s.logout);
  const demo = useDemo((s) => s.active);
  const { play } = useSound();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [entry, setEntry] = useState('');
  const [shake, setShake] = useState(false);
  /** The key last typed on the keyboard — lit on the pad for a moment. */
  const [lit, setLit] = useState<string | null>(null);
  // The entry as typed so far: keys can come faster than React re-renders.
  const entryRef = useRef('');
  const checking = useRef(false);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    api
      .players(token)
      .then(({ players }) => alive && setChildren(players))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [token]);

  const selected = children?.find((c) => c.id === selectedId) ?? null;

  const setCode = (code: string) => {
    entryRef.current = code;
    setEntry(code);
  };

  const close = () => {
    setSelectedId(null);
    setCode('');
    setNote(null);
  };

  /** What is played so far is saved first: the session that may save it ends here. */
  const begin = async (id: string, pin: string) => {
    checking.current = true;
    try {
      if (token) await saveState(token).catch(() => undefined);
      await playAs(id, pin);
      play('success');
      setActiveChild(id);
      navigate('/', { replace: true });
    } catch (err) {
      const wrong = err instanceof ApiError && err.code === 'invalid_pin';
      play('sad');
      setNote(wrong ? null : (err instanceof ApiError && err.text) || t('who.failed'));
      setShake(true);
      window.setTimeout(() => {
        setShake(false);
        setCode('');
      }, 500);
    } finally {
      window.setTimeout(() => (checking.current = false), 500);
    }
  };

  const enter = (id: string) => {
    const child = children?.find((c) => c.id === id);
    if (!child || checking.current) return;
    play('tap');
    setNote(null);
    if (!child.hasPin) {
      // No PIN set → straight in.
      void begin(id, '');
      return;
    }
    setSelectedId(id);
    setCode('');
  };

  const press = (key: string) => {
    if (!selected || key === '' || checking.current) return;
    if (key === '✓' && entryRef.current.length < PIN_MIN) return;
    play('tap');
    if (key === '⌫') {
      setCode(entryRef.current.slice(0, -1));
      return;
    }
    const next = key === '✓' ? entryRef.current : (entryRef.current + key).slice(0, PIN_MAX);
    setCode(next);
    if (key === '✓' || next.length === PIN_MAX) void begin(selected.id, next);
  };

  // The keyboard while the pad is open: digits (top row and numpad), Backspace,
  // Escape to go back.
  const pressRef = useRef(press);
  pressRef.current = press;
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      let key: string | null = null;
      if (/^[0-9]$/.test(e.key)) key = e.key;
      else if (e.key === 'Backspace' || e.key === 'Delete') key = '⌫';
      else if (e.key === 'Enter') key = '✓';
      else if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (!key) return;
      e.preventDefault();
      pressRef.current(key);
      setLit(key);
      window.setTimeout(() => setLit((now) => (now === key ? null : now)), 150);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId]);

  const signOut = () => {
    play('tap');
    if (demo) endDemo(); // the trial is over → App shows the login
    else logout(); // clears the session and the device → App shows a login
  };

  const logoutButton = (
    <div className={styles.footer}>
      <button type="button" className={styles.parentLink} onClick={signOut}>
        <span className="emoji" aria-hidden>
          <ArtIcon id="door" />
        </span>{' '}
        {t('common.logout')}
      </button>
    </div>
  );

  if (children === null) {
    return (
      <div className="page center" style={{ minHeight: '70dvh' }}>
        {failed ? <p className="muted">{t('who.failed')}</p> : <Spinner />}
        {failed && logoutButton}
      </div>
    );
  }

  // No profiles yet → point the grown-up to the parent portal.
  if (children.length === 0) {
    return (
      <div className="page center" style={{ minHeight: '70dvh' }}>
        <div className={styles.empty}>
          <span className="emoji" style={{ fontSize: '3.4rem' }} aria-hidden>
            <ArtIcon id="galaxy" />
          </span>
          <h1 className={styles.emptyTitle}>{t('who.empty')}</h1>
          <p className="muted">{t('who.emptyHint')}</p>
          <Button size="lg" icon={<FeatureIcon id="settings" />} onClick={() => navigate('/parent')}>
            {t('who.openParents')}
          </Button>
          {logoutButton}
        </div>
      </div>
    );
  }

  return (
    <div className="page stack">
      <h1 className={styles.title}>{t('who.today')}</h1>

      <div className={styles.grid}>
        {children.map((c) => {
          const theme = themeOf(c.themeId as ThemeId | null, lang);
          return (
            <motion.button
              key={c.id}
              className={styles.card}
              style={{ background: `linear-gradient(150deg, ${theme.palette.bg1}, ${theme.palette.bg2})` }}
              whileTap={{ scale: 0.94 }}
              onClick={() => enter(c.id)}
            >
              <GenderIcon gender={c.gender} className={styles.cardAvatar} />
              <span className={styles.cardName}>{c.name}</span>
              {c.nickname && <span className={styles.cardNick}>@{c.nickname}</span>}
              {c.hasPin && (
                <span className={styles.cardLock} aria-hidden>
                  <FeatureIcon id="lock" />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {logoutButton}

      {/* ---- PIN pad ---- */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className={styles.pinOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          >
            <motion.div
              className={styles.pinSheet}
              role="dialog"
              aria-modal="true"
              aria-label={t('who.hello', { name: selected.name })}
              initial={{ y: 40, scale: 0.92, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <GenderIcon gender={selected.gender} className={styles.pinAvatar} />
              <p className={styles.pinName}>{t('who.hello', { name: selected.name })}</p>
              <p className="muted">{t('who.enterCode')}</p>

              <motion.div
                className={styles.dots}
                animate={shake ? { x: [0, -10, 10, -8, 8, 0] } : {}}
                transition={{ duration: 0.45 }}
              >
                {Array.from({ length: PIN_MAX }, (_, i) => (
                  <span key={i} className={`${styles.pinDot} ${i < entry.length ? styles.pinDotOn : ''}`} />
                ))}
              </motion.div>

              <div className={styles.pad}>
                {PIN_KEYS.map((k, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`${styles.key} ${lit === k ? styles.keyLit : ''}`}
                    disabled={k === '✓' && entry.length < PIN_MIN}
                    onClick={() => press(k)}
                    aria-label={k === '⌫' ? t('who.erase') : k === '✓' ? t('who.done') : k}
                  >
                    {k}
                  </button>
                ))}
              </div>

              {note && <p className={styles.pinNote}>{note}</p>}

              <button type="button" className={styles.pinCancel} onClick={close}>
                {t('common.back')}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
