/**
 * A first name in the vocative («wołacz») — how one calls a person: «Cześć, Kubo!», «Aniu», «Piotrze».
 * A name the rules do not know (two words, Cyrillic letters, a name that does not decline) comes back as it was.
 *
 * Deliberately free of React and of `@/` imports so it runs under `node --test`.
 */

/** Names whose stem changes (a dropped «e») or that the rules below would get wrong. */
const OWN: Record<string, string> = {
  paweł: 'pawle',
  kacper: 'kacprze',
  aleksander: 'aleksandrze',
  piotr: 'piotrze',
  jacek: 'jacku',
  ola: 'olu',
  ela: 'elu',
  ala: 'alu',
  ula: 'ulu',
  mela: 'melu',
  bartosz: 'bartoszu',
};

const LATIN = /^[a-ząćęłńóśźż-]+$/i;
const VOWELS = 'aąeęioóuy';
/** Soft letters written at the end of a word, and how they are written before a vowel. */
const SOFT: Record<string, string> = { ś: 'si', ć: 'ci', ź: 'zi', ń: 'ni', dź: 'dzi' };

function cased(name: string, form: string): string {
  if (name === name.toLocaleUpperCase('pl') && name.length > 1) return form.toLocaleUpperCase('pl');
  return name[0] === name[0].toLocaleUpperCase('pl') ? form[0].toLocaleUpperCase('pl') + form.slice(1) : form;
}

function callOf(w: string): string {
  if (OWN[w]) return OWN[w];
  const last = w.slice(-1);
  const stem = w.slice(0, -1);
  if (last === 'a') {
    // Diminutives soft before «-ia» (Kasia, Ania, Zosia, Basia) call with «-u»; full names in «-ia» with «-o» (Julio, Mario).
    if (/(s|z|c|n|dz)ia$/.test(w)) return `${stem}u`;
    return `${stem}o`; // Anna → Anno, Kuba → Kubo, Julia → Julio
  }
  if (VOWELS.includes(last)) return w; // Antoni, Jerzy, Ignacy — the vocative is the name
  const soft = Object.keys(SOFT).find((s) => w.endsWith(s));
  if (soft) return `${w.slice(0, -soft.length)}${SOFT[soft]}u`; // Staś → Stasiu
  if (w.endsWith('ek')) return `${w.slice(0, -2)}ku`; // Marek → Marku, Bartek → Bartku
  if (/(k|g|ch|sz|cz|ż|rz|l|j|c|dz)$/.test(w)) return `${w}u`; // Dominik → Dominiku, Łukasz → Łukaszu, Karol → Karolu
  if (last === 'ł') return `${stem}le`; // Michał → Michale
  if (last === 'r') return `${w}ze`; // Igor → Igorze, Wiktor → Wiktorze
  if (w.endsWith('st')) return `${w.slice(0, -2)}ście`; // August → Auguście
  if (last === 't') return `${stem}cie`; // Robert → Robercie
  if (last === 'd') return `${stem}dzie`; // Dawid → Dawidzie
  return `${w}ie`; // Jan → Janie, Adam → Adamie, Jakub → Jakubie, Józef → Józefie, Maks → Maksie
}

/** A first name in the vocative, in the letters it was written in. */
export function vocative(name: string): string {
  const clean = name.trim();
  if (!clean || /\s/.test(clean) || !LATIN.test(clean)) return clean;
  return cased(clean, callOf(clean.toLocaleLowerCase('pl')));
}
