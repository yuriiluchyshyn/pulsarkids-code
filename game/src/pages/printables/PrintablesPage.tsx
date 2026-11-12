import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useT } from '@/core/translator';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useGameStore } from '@/core/child/store/useGameStore';
import { api } from '@/core/account/api/client';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { cn } from '@/core/utils/cn';
import {
  buildSheet,
  PAGE_COUNTS,
  PRINTABLE_OPS,
  stepOfChild,
  TASKS_PER_PAGE,
  type PrintableDifficulty,
  type PrintableOp,
  type PrintableSheetConfig,
  type PrintableTaskItem,
} from '@/core/printables/engine';
import styles from './Printables.module.css';

/** A4 at 96 dpi: the preview draws a page this wide and scales it to the panel. */
const PAGE_PX = 794;
const SIGNS: Record<PrintableOp, string> = { add: '+', sub: '−', mul: '×', div: '÷' };
const STARS: Record<PrintableDifficulty, string> = { 1: '🌱', 2: '⚡', 3: '🔥' };
/** The subjects of the roadmap (§6.4): only math prints today. */
const SOON = ['shop', 'flags', 'ecology', 'history'] as const;

interface ChildPreset {
  id: string;
  name: string;
  steps: Partial<Record<PrintableOp, number>>;
}

/** The children of a signed-in parent with a step in an arithmetic game — from the store, or asked of the server. */
function useChildPresets(): ChildPreset[] {
  const token = useAuthStore((s) => s.token);
  const stored = useGameStore((s) => s.children);
  const [fetched, setFetched] = useState<{ id: string; profile?: { name?: string }; progress?: Record<string, number> }[] | null>(null);
  useEffect(() => {
    if (!token || stored.length) return;
    let alive = true;
    api
      .getState<{ children?: typeof fetched }>(token)
      .then(({ state }) => alive && setFetched(state?.children ?? []))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [token, stored.length]);
  const children = stored.length ? stored : (fetched ?? []);
  return children
    .map((c) => ({
      id: c.id,
      name: c.profile?.name ?? '',
      steps: Object.fromEntries(PRINTABLE_OPS.flatMap((op) => (stepOfChild(c.progress ?? {}, op) ? [[op, stepOfChild(c.progress ?? {}, op)]] : []))),
    }))
    .filter((c) => Object.keys(c.steps).length > 0);
}

/** One task as printed: a row «14 + 8 = ____», or a column with the places lined up. */
function Task({ task, answer }: { task: PrintableTaskItem; answer?: boolean }) {
  if (task.column) {
    const [a, sign, b] = task.terms;
    const width = Math.max(a.length, b.length, task.correctAnswer.length) + 1;
    return (
      <div className={styles.columnTask} style={{ '--w': `${width}ch` } as CSSProperties}>
        <span className={styles.index}>{task.taskIndex}.</span>
        <span className={styles.columnBody}>
          <span>{a}</span>
          <span>
            <b>{sign}</b>
            {b}
          </span>
          <span className={styles.columnAnswer}>{answer ? task.correctAnswer : ' '}</span>
        </span>
      </div>
    );
  }
  return (
    <div className={styles.rowTask}>
      <span className={styles.index}>{task.taskIndex}.</span>
      <span>
        {task.terms.join(' ')} = {answer ? <b>{task.correctAnswer}</b> : <span className={styles.blank} />}
      </span>
    </div>
  );
}

/**
 * «🖨 Аркуші для друку» (PRD v4.1 §4.5, §6) — open to everyone, no sign-in (Free Tier): the parent chooses the
 * operations, the difficulty, the pages, and sees the A4 sheets at once on the right; «Роздрукувати» prints only
 * them (`@media print`). A signed-in parent also gets a preset per child: the sums of the steps that child is at.
 * The sums are the arithmetic games' own (`core/printables/engine.ts`).
 */
export function PrintablesPage() {
  const t = useT();
  usePageMeta({ title: t('printables.title') });
  const [params] = useSearchParams();
  const presets = useChildPresets();
  const [config, setConfig] = useState<PrintableSheetConfig>({
    operations: { add: true, sub: true, mul: false, div: false },
    difficultyLevel: 1,
    format: 'row',
    tasksPerPage: 20,
    pageCount: 1,
    includeAnswerKey: true,
    includeHeaderInfo: true,
  });
  const [childId, setChildId] = useState<string | null>(params.get('child'));
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 2 ** 31));
  const preset = presets.find((p) => p.id === childId);
  const sheet = useMemo(() => buildSheet({ ...config, stepIndex: preset?.steps }, seed), [config, preset, seed]);
  const patch = (next: Partial<PrintableSheetConfig>) => setConfig((c) => ({ ...c, ...next }));

  // The preview: real A4 pages scaled to the panel.
  const panel = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / PAGE_PX));
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const head = (page: number, title: string) => (
    <header className={styles.sheetHead}>
      <div className={styles.sheetTitle}>
        <span>{title}</span>
        <span className={styles.sheetStars}>{STARS[config.difficultyLevel]}</span>
      </div>
      {config.includeHeaderInfo && page === 1 && (
        <div className={styles.fields}>
          <span>{t('printables.sheet.name')} ____________________</span>
          <span>{t('printables.sheet.date')} __________</span>
          <span>{t('printables.sheet.time')} ______</span>
        </div>
      )}
    </header>
  );

  return (
    <div className={cn('page', styles.layout)}>
      {/* ---- The configurator ---- */}
      <aside className={styles.config}>
        <h1 className={styles.title}>
          <span className="emoji" aria-hidden>
            🖨
          </span>{' '}
          {t('printables.title')}
        </h1>
        <p className={styles.hint}>{t('printables.lead')}</p>

        <h2 className={styles.label}>{t('printables.subject')}</h2>
        <div className={styles.chips}>
          <Chip icon="➕" label={t('printables.subjects.math')} active onClick={() => undefined} />
          {SOON.map((id) => (
            <span key={id} className={styles.soon}>
              {t(`printables.subjects.${id}`)} · {t('printables.soon')}
            </span>
          ))}
        </div>

        {presets.length > 0 && (
          <>
            <h2 className={styles.label}>{t('printables.preset')}</h2>
            <div className={styles.chips}>
              <Chip icon="🎚️" label={t('printables.byLevel')} active={!preset} onClick={() => setChildId(null)} />
              {presets.map((p) => (
                <Chip key={p.id} icon="🧒" label={p.name} active={preset?.id === p.id} onClick={() => setChildId(p.id)} />
              ))}
            </div>
            {preset && <p className={styles.hint}>{t('printables.presetHint', { name: preset.name })}</p>}
          </>
        )}

        <h2 className={styles.label}>{t('printables.operations')}</h2>
        <div className={styles.checks}>
          {PRINTABLE_OPS.map((op) => (
            <label key={op} className={styles.check}>
              <input type="checkbox" checked={config.operations[op]} onChange={(e) => patch({ operations: { ...config.operations, [op]: e.target.checked } })} />
              {t(`printables.op.${op}`)} ({SIGNS[op]})
            </label>
          ))}
        </div>

        {!preset && (
          <>
            <h2 className={styles.label}>{t('printables.difficulty')}</h2>
            <input
              className={styles.slider}
              type="range"
              min={1}
              max={3}
              step={1}
              value={config.difficultyLevel}
              onChange={(e) => patch({ difficultyLevel: Number(e.target.value) as PrintableDifficulty })}
              aria-label={t('printables.difficulty')}
            />
            <p className={styles.hint}>
              {STARS[config.difficultyLevel]} {t(`printables.level.${config.difficultyLevel}`)}
            </p>
          </>
        )}

        <h2 className={styles.label}>{t('printables.format')}</h2>
        <div className={styles.chips}>
          <Chip label={t('printables.formatRow')} active={config.format === 'row'} onClick={() => patch({ format: 'row' })} />
          <Chip label={t('printables.formatColumn')} active={config.format === 'column'} onClick={() => patch({ format: 'column' })} />
        </div>

        <h2 className={styles.label}>{t('printables.pages')}</h2>
        <div className={styles.chips}>
          {PAGE_COUNTS.map((n) => (
            <Chip key={n} label={String(n)} active={config.pageCount === n} onClick={() => patch({ pageCount: n })} />
          ))}
        </div>
        <h2 className={styles.label}>{t('printables.perPage')}</h2>
        <div className={styles.chips}>
          {TASKS_PER_PAGE.map((n) => (
            <Chip key={n} label={String(n)} active={config.tasksPerPage === n} onClick={() => patch({ tasksPerPage: n })} />
          ))}
        </div>

        <label className={styles.check}>
          <input type="checkbox" checked={config.includeAnswerKey} onChange={(e) => patch({ includeAnswerKey: e.target.checked })} />
          {t('printables.answers')}
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={config.includeHeaderInfo} onChange={(e) => patch({ includeHeaderInfo: e.target.checked })} />
          {t('printables.fields')}
        </label>

        <div className={styles.actions}>
          <Button block size="lg" icon="🖨" onClick={() => window.print()}>
            {t('printables.print')}
          </Button>
          <Button block variant="ghost" icon="📄" onClick={() => window.print()}>
            {t('printables.pdf')}
          </Button>
          <Button block variant="ghost" icon="🔄" onClick={() => setSeed((s) => s + 1)}>
            {t('printables.again')}
          </Button>
        </div>
        <p className={styles.hint}>{t('printables.pdfHint')}</p>
      </aside>

      {/* ---- The live preview: what is printed, and nothing else ---- */}
      <div className={styles.preview} ref={panel}>
        <div id="printable-sheet-area" className={styles.sheets} style={{ '--k': scale } as CSSProperties}>
          {sheet.pages.map((page) => (
            <div key={page.pageNumber} className={styles.frame}>
              <section className={cn(styles.a4, 'page-break')}>
                {head(page.pageNumber, t('printables.sheet.title'))}
                <div className={cn(styles.grid, config.format === 'column' && styles.gridColumns)}>
                  {page.tasks.map((task) => (
                    <Task key={task.id} task={task} />
                  ))}
                </div>
                <footer className={styles.sheetFoot}>
                  Pulsar Kids · {page.pageNumber}/{sheet.pages.length + (sheet.answerKeyPage ? 1 : 0)}
                </footer>
              </section>
            </div>
          ))}
          {sheet.answerKeyPage && (
            <div className={styles.frame}>
              <section className={cn(styles.a4, 'page-break')}>
                {head(sheet.answerKeyPage.pageNumber, t('printables.sheet.answers'))}
                <div className={cn(styles.grid, styles.gridAnswers)}>
                  {sheet.pages.flatMap((p) => p.tasks).map((task) => (
                    <Task key={task.id} task={{ ...task, column: false }} answer />
                  ))}
                </div>
                <footer className={styles.sheetFoot}>
                  Pulsar Kids · {sheet.answerKeyPage.pageNumber}/{sheet.answerKeyPage.pageNumber}
                </footer>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
