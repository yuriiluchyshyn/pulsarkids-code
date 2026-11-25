import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { useT } from '@/core/translator';
import { taskStepOf } from '@/core/child/progress/path';
import { childCountryOf, useGameStore } from '@/core/child/store/useGameStore';
import type { GameSessionConfig } from '../useGameSession';
import type { GameSession } from './types';

/**
 * What a game says before play: the module's themed, child-level intro (or
 * the static one), as it is shown and as the voice says it — in the voice's
 * language when that is another. The endless mode at the end of a walked
 * path is introduced as such instead.
 */
export function useTaskIntro(config: GameSessionConfig, session: GameSession) {
  const theme = useActiveTheme();
  const t = useT(session.langs.shown);
  const sayT = useT(session.langs.said);
  const { module } = session;
  const sub = module?.subCategories.find((s) => s.id === config.subCategoryId);
  // A game introduces its learning steps; the path has a checkpoint after every four of them.
  const country = useGameStore(childCountryOf);
  const learnStep = sub ? taskStepOf(sub, config.step, country) : config.step;
  const introText = module?.getIntro?.(config.subCategoryId, theme, learnStep) ?? sub?.intro;
  const saidModule = moduleRegistry.get(config.moduleId, session.langs.said);
  const saidTheme = useActiveTheme(session.langs.said);
  const introSpeech =
    session.langs.said === session.langs.shown
      ? introText
      : (saidModule?.getIntro?.(config.subCategoryId, saidTheme, learnStep) ?? saidModule?.subCategories.find((s) => s.id === config.subCategoryId)?.intro ?? introText);
  if (session.endless) return { sub, introText: t('game.endless.intro'), introSpeech: sayT('game.endless.intro') };
  // A checkpoint (every fifth level) says what it is: a level of reminders (`docs/architecture/checkpoint-review-levels.md`).
  if (session.checkpoint) return { sub, introText: t('game.checkpoint.intro'), introSpeech: sayT('game.checkpoint.intro') };
  return { sub, introText, introSpeech };
}
