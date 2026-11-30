import { useEffect, useState } from 'react';
import { api, type QualityRow } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useAllowance } from '@/core/account/billing/usePlan';
import { useGameStore } from '@/core/child/store/useGameStore';
import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { sumByGame, totalOf } from '@/core/child/progress/quality';
import { PlanLock } from '@/components/paywall/PlanLock';
import { useLang, useT } from '@/core/translator';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import styles from './Parent.module.css';
import own from './TaskQuality.module.css';

/** How many games are listed: those with the most mistakes. */
const SHOWN = 8;

/**
 * How the child's tasks went over the last eight weeks: done at once, with a first mistake, and the mistakes after it —
 * for the parents alone (docs/specs/features/mistake-analytics.feature). Where the plan shows no progress, its lock.
 */
export function TaskQuality() {
  const t = useT();
  const lang = useLang();
  const token = useAuthStore((s) => s.token);
  const childId = useGameStore((s) => s.activeChildId);
  const { progress: locked } = useAllowance();
  const [rows, setRows] = useState<QualityRow[] | null>(null);

  useEffect(() => {
    if (!token || !childId || locked) return;
    let gone = false;
    setRows(null);
    api.qualityOf(token, childId).then(
      (answer) => !gone && setRows(answer.rows),
      () => !gone && setRows([]),
    );
    return () => {
      gone = true;
    };
  }, [token, childId, locked]);

  const title = (id: string) => {
    const [moduleId, subId] = id.split(':');
    return moduleRegistry.get(moduleId, lang)?.subCategories.find((sub) => sub.id === subId)?.label ?? id;
  };
  const games = rows ? sumByGame(rows) : [];
  const all = totalOf(games);

  return (
    <div className={styles.group}>
      <h4 className={styles.groupTitle}>
        <TitleWithInfo info={t('parent.quality.hint')}>{t('parent.quality.title')}</TitleWithInfo>
      </h4>
      {locked ? (
        <PlanLock perk="progress">
          <dl className={own.totals}>
            {(['atOnce', 'first', 'repeat'] as const).map((key) => (
              <div key={key}>
                <dt>{t(`parent.quality.${key}` as const)}</dt>
                <dd>00</dd>
              </div>
            ))}
          </dl>
        </PlanLock>
      ) : games.length === 0 ? (
        <p className={styles.hint}>{rows ? t('parent.quality.none') : '…'}</p>
      ) : (
        <>
          <dl className={own.totals}>
            <div>
              <dt>{t('parent.quality.atOnce')}</dt>
              <dd>{all.atOnce}</dd>
            </div>
            <div>
              <dt>{t('parent.quality.first')}</dt>
              <dd>{all.firstMistakes}</dd>
            </div>
            <div>
              <dt>{t('parent.quality.repeat')}</dt>
              <dd>{all.repeatMistakes}</dd>
            </div>
          </dl>
          <ul className={own.games}>
            {games.slice(0, SHOWN).map((game) => (
              <li key={game.game}>
                <b>{title(game.game)}</b>
                <span>{t('parent.quality.line', { atOnce: game.atOnce, first: game.firstMistakes, repeat: game.repeatMistakes })}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
