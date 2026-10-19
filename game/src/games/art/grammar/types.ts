import type { ModuleTexts } from '@/core/game/kernel/types';
import type { ColorId } from '../content/data';

/** The words of one task of «Змішувач Кольорів» (`mixer.tasks.<id>` of the language's `art.json`). */
export interface MixTaskTexts {
  /** «Зроби кораловий колір.» */
  prompt: string;
  /** The colour as the sample's caption: «Кораловий». */
  name: string;
  /** The three rungs of the ladder: look, which tubes, how many drops. */
  hints: string[];
  facts: string[];
}

/** Everything the Art galaxy says, in one language. */
export interface ArtTexts {
  cards?: ModuleTexts;
  /** What the mixer tells when something new comes onto the table on `step`. */
  introFor(step: number): string | undefined;
  /** What a tube of the mixer is called: «Червона», «Пурпурова». */
  tubes: Record<string, string>;
  /** What a glitter is called: «Золотий». */
  glitters: Record<string, string>;
  /** A mixer task's words, by its pack id. */
  mixTask(id: string): MixTaskTexts;
  /** What a colour of «Вивчаємо кольори» is called: «Фіолетовий», «Блискучий рожевий». */
  colors: Record<ColorId, string>;
  /** «Вивчаємо кольори»: «Вибери жовтий колір.» */
  pickColor(color: ColorId): string;
  /** «Який це колір?» */
  nameColor: string;
}
