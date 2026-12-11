import { ArtIcon, ArtifactIcon } from '@/components/art/ArtIcon';
import { useEffect, useState, type CSSProperties } from 'react';
import type { LearningModule, SubCategory } from '@/core/game/kernel/types';
import type { JournalAnswer, JournalEntry, JournalGame } from '@/core/game/journal/types';
import { dayKey, isOpen, journalKey, streakOf } from '@/core/game/journal/journal';
import { speaks } from '@/core/game/kernel/types';
import { TIP_PREFIX, useGameStore } from '@/core/child/store/useGameStore';
import { useLang, useT, useVoiceLang } from '@/core/translator';
import { voice, useVoiceStopsOnLeave } from '@/core/audio/voice';
import { useSound } from '@/core/audio/useSound';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { useScreenTime } from '@/components/game/useScreenTime';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { GalaxyIcon } from '@/components/ui/GalaxyIcon';
import { JournalWizard } from './JournalWizard';
import { JournalHistory, dayName } from './JournalHistory';
import { JournalOutcomeView } from './JournalOutcomeView';
import { cn } from '@/core/utils/cn';
import header from '@/components/game/GameScreen/GameHeader.module.css';
import styles from './Journal.module.css';
import { BackButton } from '@/components/ui/BackButton';

interface Props {
  module: LearningModule;
  sub: SubCategory & { journal: JournalGame };
  onExit: () => void;
}

type View = { kind: 'home' } | { kind: 'intro' } | { kind: 'wizard' } | { kind: 'done'; day: string; reward: number } | { kind: 'history' };

/** What an outcome says aloud: its headline, its title and the things to wear. */
function spokenOutcome(game: JournalGame, entry: JournalEntry, lang: Parameters<JournalGame['outcome']>[1], day: string): string {
  const outcome = game.outcome(entry, lang, day);
  return outcome.speech ?? [outcome.headline, outcome.title, ...outcome.lines.map((l) => l.text)].filter(Boolean).join(' ');
}

/** «Записано: четвер, 5 листопада, 08:14» — when an entry was made, by the device's clock. */
const notedAt = (at: string, lang: string): string => {
  const when = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).format(new Date(at));
  return when.charAt(0).toLocaleUpperCase(lang) + when.slice(1);
};

/**
 * The screen of every journal game (`core/game/journal`): two ways in — «add an observation»
 * and «view the observations». The first add tells what the game is (read aloud, once per
 * child: a `tip:` key, so a parent's «show the tips again» brings it back); after that it goes
 * straight to the steps (`JournalWizard`). An entry's meaning is shown and read aloud; a day
 * of the list can be swiped away. Opens instead of the task shell for a game with `journal` (`GamePage`).
 */
export function JournalScreen({ module, sub, onExit }: Props) {
  const t = useT();
  const shown = useLang();
  const voiceLang = useVoiceLang();
  // The voice reads the game in its own language when the game is written in it.
  const said = speaks(sub, voiceLang) ? voiceLang : shown;
  const game = sub.journal;
  const key = journalKey(module.id, sub.id);
  const journal = useGameStore((s) => s.journals[key]) ?? {};
  const saveEntry = useGameStore((s) => s.saveJournalEntry);
  const deleteEntry = useGameStore((s) => s.deleteJournalEntry);
  const introTip = `journal-intro:${key}`;
  const introSeen = useGameStore((s) => s.treasures.includes(`${TIP_PREFIX}${introTip}`));
  const markTipSeen = useGameStore((s) => s.markTipSeen);
  const theme = useActiveTheme();
  const { play } = useSound();
  useVoiceStopsOnLeave();
  // Noting the weather is time with the game too: it counts, like a level does.
  useScreenTime(true, `${module.id}:${sub.id}`);

  const [view, setView] = useState<View>({ kind: 'home' });
  const [opened, setOpened] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  // The morning's window closes while the screen is open: look at the clock now and then.
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  const today = dayKey(now);
  const todays = journal[today];
  const open = isOpen(game.opensUntil, now);
  const streak = streakOf(journal, today);
  const empty = Object.keys(journal).length === 0;

  // What this game is is told before the first entry only: a child who has noted a day already knows.
  const add = () => {
    if (sub.intro && !introSeen && empty) {
      markTipSeen(introTip);
      setView({ kind: 'intro' });
      voice.say(sub.intro, 'taskIntro', shown);
      return;
    }
    voice.stop();
    setView({ kind: 'wizard' });
  };

  const home = () => {
    voice.stop();
    setView({ kind: 'home' });
  };

  const finish = (answers: Record<string, JournalAnswer>) => {
    const at = new Date();
    const day = dayKey(at);
    const entry: JournalEntry = { at: at.toISOString(), answers: { ...answers, ...(game.complete?.(answers, at) ?? {}) } };
    const first = saveEntry(module.id, sub.id, day, entry, game.reward);
    play(first ? 'win' : 'success');
    setView({ kind: 'done', day, reward: first ? game.reward : 0 });
    voice.say(spokenOutcome(game, entry, said, day), 'taskPrompt', said);
  };

  // A tap on one part of what a day means reads that part alone. The words are shown in the
  // screen's language, so they are read in it.
  const sayPart = (text: string) => voice.say(text, 'taskPrompt', shown);

  const openDay = (day: string) => {
    setOpened(day);
    const entry = journal[day];
    if (entry) voice.say(spokenOutcome(game, entry, said, day), 'taskPrompt', said);
  };

  return (
    <div className={cn(styles.screen, view.kind === 'wizard' && styles.screenFit)}>
      <div className={header.header}>
        <BackButton className={header.back} onClick={onExit} label={t('game.back')} tip="home" />
        <div className={header.headerMain}>
          <div className={header.title} style={{ '--chars': Math.max(...sub.label.split(/\s+/).map((w) => w.length)) + 2 } as CSSProperties}>
            <GalaxyIcon id={module.id} emoji={sub.icon} className={header.titleIcon} />
            <span className={header.titleText}>{sub.label}</span>
          </div>
        </div>
      </div>

      {view.kind === 'wizard' && (
        <JournalWizard
          game={game}
          shown={shown}
          said={said}
          onCancel={home}
          onDone={finish}
        />
      )}

      {view.kind === 'done' && journal[view.day] && (
        <section className={styles.today}>
          <JournalOutcomeView outcome={game.outcome(journal[view.day], shown, view.day)} summary={game.summary(journal[view.day], shown)} onSay={sayPart} />
          {view.reward > 0 && (
            <p className={styles.reward}>
              {t('journal.reward')}{' '}
              <strong>
                +{view.reward} <ArtifactIcon artifact={theme.artifact} />
              </strong>
            </p>
          )}
          <Button block icon={<ArtIcon id="journal" />} onClick={() => setView({ kind: 'history' })}>
            {t('journal.toJournal')}
          </Button>
        </section>
      )}

      {view.kind === 'intro' && (
        <section className={styles.home}>
          {sub.intro && (
            // Text, not a control: no 🔊 — a tap on it reads it (Tap-to-Read).
            <p className={styles.intro} data-read-lang={shown}>
              {sub.intro}
            </p>
          )}
          <Button block size="lg" icon={<ArtIcon id="plus" />} onClick={() => setView({ kind: 'wizard' })}>
            {t('journal.start')}
          </Button>
          <Button variant="ghost" block onClick={home}>
            {t('journal.back')}
          </Button>
        </section>
      )}

      {view.kind === 'home' && (
        <section className={styles.home}>
          {/* One observation a day: once today's is noted, it stays as it is until tomorrow. */}
          {todays ? (
            <>
              <p className={styles.todayTitle}>{t('journal.doneToday')}</p>
              <p className={styles.closed}>
                <span className="emoji" aria-hidden>
                  <ArtIcon id="sunrise" />
                </span>{' '}
                {t('journal.tomorrow')}
              </p>
            </>
          ) : open ? (
            <Button block size="lg" icon={<ArtIcon id="plus" />} onClick={add}>
              {t('journal.add')}
            </Button>
          ) : (
            <p className={styles.closed}>
              <span className="emoji" aria-hidden>
                <ArtIcon id="moon" />
              </span>{' '}
              {t('journal.closed', { hour: game.opensUntil ?? 0 })}
            </p>
          )}
          {/* Closed before the first entry: what the game is, to read now and do tomorrow morning. */}
          {!open && empty && sub.intro && <p className={styles.intro}>{sub.intro}</p>}
          <Button variant="accent" block size="lg" icon={<ArtIcon id="journal" />} disabled={empty} onClick={() => setView({ kind: 'history' })}>
            {t('journal.view')}
          </Button>
        </section>
      )}

      {view.kind === 'history' && (
        <>
          <Button variant="ghost" block icon="⬅️" onClick={home}>
            {t('journal.back')}
          </Button>
          <JournalHistory game={game} journal={journal} lang={shown} today={today} streak={streak} onOpen={openDay} onDelete={(day) => {
              deleteEntry(module.id, sub.id, day, game.reward);
              // The last day gone: nothing is left to look at.
              if (Object.keys(journal).length <= 1) home();
            }} />
        </>
      )}

      <Modal open={opened !== null && Boolean(journal[opened ?? ''])} onClose={() => setOpened(null)} title={opened ? (opened === today ? t('journal.today') : dayName(opened, shown)) : ''} icon={sub.icon}>
        {opened && journal[opened] && <p className={styles.notedAt}>🕒 {t('journal.notedAt', { when: notedAt(journal[opened].at, shown) })}</p>}
        {opened && journal[opened] && (
          <JournalOutcomeView
            outcome={game.outcome(journal[opened], shown, opened)}
            summary={game.summary(journal[opened], shown)}
            title={opened === today ? undefined : game.outcome(journal[opened], shown, opened).pastTitle}
            onSay={sayPart}
          />
        )}
      </Modal>
    </div>
  );
}
