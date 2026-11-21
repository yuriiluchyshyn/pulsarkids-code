/**
 * A first name in the vocative («кличний відмінок») — how one calls a person: «Привіт, Якове!», «Маріє», «Андрію».
 * A name the rules do not know (two words, Latin letters, an ending of another language) comes back as it was:
 * better «Привіт, Нікі!» than a made-up form.
 *
 * Deliberately free of React and of `@/` imports so it runs under `node --test`.
 */

/** Names whose stem changes (і → о in the closed syllable) or that the rules below would get wrong. */
const OWN: Record<string, string> = {
  яків: 'якове',
  федір: 'федоре',
  сидір: 'сидоре',
  нестір: 'несторе',
  антін: 'антоне',
  прокіп: 'прокопе',
  тодір: 'тодоре',
  ілля: 'ілле',
  кузьма: 'кузьмо',
  любов: 'любове',
  лев: 'леве',
  олег: 'олеже',
};

const VOWELS = 'аеєиіїоуюя';
const CYRILLIC = /^[а-щьюяєіїґ'’ʼ-]+$/i;

function lower(name: string): string {
  return name.toLocaleLowerCase('uk');
}

/** `form` written the way `name` was: «ЯКІВ» → «ЯКОВЕ», «яків» → «якове», «Яків» → «Якове». */
function cased(name: string, form: string): string {
  if (name === name.toLocaleUpperCase('uk') && name.length > 1) return form.toLocaleUpperCase('uk');
  return name[0] === name[0].toLocaleUpperCase('uk') ? form[0].toLocaleUpperCase('uk') + form.slice(1) : form;
}

function callOf(w: string): string {
  if (OWN[w]) return OWN[w];
  const last = w.slice(-1);
  const before = w.slice(-2, -1);
  const stem = w.slice(0, -1);
  if (w.endsWith('ія')) return `${stem}є`; // Марія → Маріє, Софія → Софіє
  if (last === 'я') return VOWELS.includes(before) ? `${stem}є` : `${stem}ю`; // Мая → Має; Оля → Олю, Наталя → Наталю
  if (last === 'а') return `${stem}о`; // Анна → Анно, Микита → Микито, Ольга → Ольго
  if (last === 'о') {
    if (VOWELS.includes(before)) return w; // Лео
    return w.endsWith('ко') ? `${stem}у` : `${stem}е`; // Марко → Марку, Сашко → Сашку; Петро → Петре, Михайло → Михайле
  }
  if (VOWELS.includes(last)) return w; // Нікі, Рене — not declined
  if (last === 'й') return `${stem}ю`; // Андрій → Андрію, Миколай → Миколаю
  if (last === 'ь') return `${stem}ю`; // Василь → Василю, Петрусь → Петрусю
  if (last === 'к') return `${w}у`; // Владик → Владику
  if (last === 'г') return `${stem}же`; // Олег → Олеже
  if (last === 'х') return `${w}у`;
  if ('жчшщ'.includes(last)) return `${w}у`; // Ілліч → Ілличу (rare in names)
  return `${w}е`; // Іван → Іване, Ігор → Ігоре, Олександр → Олександре, Тарас → Тарасе
}

/** A first name in the vocative, in the letters it was written in. */
export function vocative(name: string): string {
  const clean = name.trim();
  if (!clean || /\s/.test(clean) || !CYRILLIC.test(clean)) return clean;
  return cased(clean, callOf(lower(clean)));
}
