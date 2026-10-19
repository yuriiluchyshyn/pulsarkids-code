import type { MixTaskTexts } from './types';

/** The words of «Змішувач Кольорів» in a language's `art.json`. */
export interface MixerWords {
  tubes: Record<string, string>;
  glitters: Record<string, string>;
  introFor: Record<string, string>;
  tasks: Record<string, Omit<MixTaskTexts, 'name'> & { name: string }>;
}

/** The mixer's part of a language's texts: its tasks' words come from the pack as written; a sample's caption starts with a capital. */
export function mixerTexts(J: MixerWords, lang: string) {
  return {
    introFor: (step: number) => J.introFor[String(step)],
    tubes: J.tubes,
    glitters: J.glitters,
    mixTask: (id: string): MixTaskTexts => {
      const words = J.tasks[id];
      return { ...words, name: words.name.charAt(0).toLocaleUpperCase(lang) + words.name.slice(1) };
    },
  };
}
