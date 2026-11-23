// Пак «Смачних Дробів», етапи 3–7 (рівні 23–120): 98 рівнів по 5 нових і 5 бічних завдань.
// Усі відповіді рахуються точними дробами; кожне завдання має бал складності (модель `арифметика/складність_чисел.md`,
// кроки дробів беруться з `stepCost` у `арифметика/build/lib.mjs`), рівень добирає завдання з пулу за квантилями балів.
//
//   node pack.mjs                       — збирає пак і перевіряє (нічого не пише)
//   node pack.mjs --write-doc ../README.md   — вписує таблицю рівнів у документ
//   node pack.mjs --import              — пише ../pack/fractions.json і game/src/games/math/content/fractions.ts
//
// Важливо: гра читає дріб `2/6` як `1/3` (`arithmetic/number.ts` скорочує), тож у паку тільки скорочені операнди.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as L from '../../арифметика/build/lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIRST_LEVEL = 23; // перший рівень пака в наскрізній нумерації гри (1–22 — читання й «навпаки»)
const LAST_LEVEL = 120;
const NEW = 5;
const POOL_TRIES = 6000;
const POOL_MAX = 300;
const MINUS = L.MINUS;

const { Q, qadd, qsub, qmul, qdiv, qneg, rng, ri, pick, shuffle, gcd } = L;
const D = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const lcm = (a, b) => (a * b) / gcd(a, b);
const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

// ───────────────────────── Рецепти рівнів ─────────────────────────
// Поля рецепта (усі необов’язкові, крім ops/seq):
//   n        кількість чисел (число або [min,max])
//   ops      дозволені знаки на кожному місці ('+','-','*','/'); seq — готові послідовності знаків (рядки довжини n−1)
//   kinds    види чисел по місцях: f — правильний дріб, u — одиничний (1/d), g — правильний не одиничний,
//            p — неправильний дріб, i — ціле, m — мішане число; рядок на кожну довжину n
//   den      знаменники; denMax — до якого можна розширити, якщо пул малий
//   rel      зв’язок знаменників: same | mult (один кратний іншому) | coprime | common (спільний дільник, жоден не кратний) | any
//   free     номери чисел, чий знаменник вільний від rel (напр. множник поза дужками)
//   shape    flat | brA | brB | brM | brAB (дужки; кожна пара дужок мусить міняти відповідь)
//   signs    рядки знаків чисел ('+-' — друге від’ємне); neg:true — хоча б одне від’ємне
//   res      lt1 | eq1 | gt1 | int | frac | neg | nonneg | any — яким має бути результат
//   reduce   no — жоден крок не скорочується | yes — є крок, що скорочується | any
//   zero     рівно нуль   int — ціла відповідь дозволена   recip — імовірність пари взаємно обернених
//   form     frac (неправильний дріб лишається дробом) | mixed (стає мішаним числом)
//   mix      рівні, з чиїх рецептів складається цей (закріплення)
const S = (lv, cat, name, o) => ({ lv, cat, name, ...o });
const SPECS = [
  // ── Етап 3. Чотири дії над двома дробами ──
  S(23, 'frac-add-same', 'Додавання, один знаменник, сума менша за 1', { seq: ['+'], den: D(3, 6), denMax: 12, rel: 'same', res: 'lt1', reduce: 'no' }),
  S(24, 'frac-add-same', 'Додавання, знаменники 7–12, сума менша за 1', { seq: ['+'], den: D(7, 12), rel: 'same', res: 'lt1', reduce: 'no' }),
  S(25, 'frac-add-same', 'Додавання, сума дорівнює 1', { seq: ['+'], den: D(3, 12), rel: 'same', res: 'eq1', int: true }),
  S(26, 'frac-add-same', 'Додавання, сума більша за 1 (неправильний дріб)', { seq: ['+'], den: D(3, 9), denMax: 12, rel: 'same', res: 'gt1', reduce: 'no' }),
  S(27, 'frac-add-same', 'Додавання: усе разом, знаменники до 12', { seq: ['+'], den: D(3, 12), rel: 'same', res: 'any', reduce: 'no' }),
  S(28, 'frac-add-same', 'Додавання, відповідь скорочується', { seq: ['+'], den: D(5, 12), rel: 'same', res: 'any', reduce: 'yes' }),
  S(29, 'frac-sub-same', 'Віднімання, один знаменник', { seq: ['-'], den: D(3, 6), denMax: 12, rel: 'same', reduce: 'no' }),
  S(30, 'frac-sub-same', 'Віднімання, знаменники 7–12', { seq: ['-'], den: D(7, 12), rel: 'same', reduce: 'no' }),
  S(31, 'frac-sub-zero', 'Віднімання, різниця дорівнює 0', { seq: ['-'], den: D(3, 12), rel: 'same', zero: true }),
  S(32, 'frac-sub-improper', 'Віднімання від неправильного дробу, лишається менше 1', { seq: ['-'], kinds: ['pf'], den: D(3, 9), denMax: 12, rel: 'same', res: 'lt1' }),
  S(33, 'frac-sub-improper', 'Віднімання від неправильного дробу, лишається більше 1', { seq: ['-'], kinds: ['pf'], den: D(3, 9), denMax: 12, rel: 'same', res: 'gt1' }),
  S(34, 'frac-addsub-same', 'Додавання й віднімання вперемішку', { seq: ['+', '-'], den: D(3, 12), rel: 'same', res: 'any' }),
  S(35, 'frac-mul', 'Множення: одиничні дроби', { seq: ['*'], kinds: ['uu'], den: D(2, 6), denMax: 9, rel: 'any' }),
  S(36, 'frac-mul', 'Множення: дріб на одиничний', { seq: ['*'], kinds: ['gu', 'ug'], den: D(3, 6), denMax: 9, rel: 'any' }),
  S(37, 'frac-mul', 'Множення: дріб на дріб, скорочувати не треба', { seq: ['*'], kinds: ['gg'], den: D(3, 7), denMax: 10, rel: 'any', reduce: 'no' }),
  S(38, 'frac-mul-reduce', 'Множення: добуток скорочується', { seq: ['*'], kinds: ['ff'], den: D(2, 8), rel: 'any', reduce: 'yes' }),
  S(39, 'frac-mul', 'Множення: знаменники до 8', { seq: ['*'], kinds: ['ff'], den: D(2, 8), rel: 'any' }),
  S(40, 'frac-mul', 'Множення: є й обернені дроби (добуток 1)', { seq: ['*'], kinds: ['ff'], den: D(2, 8), rel: 'any', recip: 0.4, int: true }),
  S(41, 'frac-div', 'Ділення: одиничні дроби, відповідь ціле число', { seq: ['/'], kinds: ['uu'], den: D(2, 12), rel: 'mult', res: 'int' }),
  S(42, 'frac-div', 'Ділення: один знаменник, відповідь ціле число', { seq: ['/'], kinds: ['ff'], den: D(5, 12), rel: 'same', res: 'int' }),
  S(43, 'frac-div', 'Ділення: один знаменник, відповідь дріб', { seq: ['/'], kinds: ['ff'], den: D(5, 12), rel: 'same', res: 'frac' }),
  S(44, 'frac-div', 'Ділення: одиничні дроби, відповідь дріб', { seq: ['/'], kinds: ['uu'], den: D(2, 6), denMax: 9, rel: 'any', res: 'frac' }),
  S(45, 'frac-div-flip', 'Ділення: дріб на дріб (перевертаємо дільник)', { seq: ['/'], kinds: ['ff'], den: D(2, 8), rel: 'any', res: 'frac' }),
  S(46, 'frac-div-flip', 'Ділення: усе разом', { seq: ['/'], kinds: ['ff'], den: D(2, 8), rel: 'any', int: true }),

  // ── Етап 4. Кілька операндів ──
  S(47, 'frac-chain-add', 'Три дроби, один знаменник: + +', { n: 3, seq: ['++'], den: D(5, 12), rel: 'same', reduce: 'no' }),
  S(48, 'frac-chain-addsub', 'Три дроби, один знаменник: + −', { n: 3, seq: ['+-', '-+'], den: D(5, 12), rel: 'same' }),
  S(49, 'frac-chain-sub', 'Три дроби, один знаменник: − −', { n: 3, seq: ['--'], den: D(5, 12), rel: 'same' }),
  S(50, 'frac-chain-add', 'Чотири дроби, один знаменник: + + +', { n: 4, seq: ['+++'], den: D(5, 8), rel: 'same', int: true }),
  S(51, 'frac-chain-addsub', 'Чотири дроби, знаки вперемішку', { n: 4, ops: ['+', '-'], den: D(7, 13), rel: 'same' }),
  S(52, 'frac-chain-addsub', 'Чотири дроби, відповідь більша за 1', { n: 4, ops: ['+', '-'], den: D(7, 13), rel: 'same', res: 'gt1' }),
  S(53, 'frac-chain-mul', 'Три дроби: множення, скорочення по дорозі', { n: 3, seq: ['**'], kinds: ['fff'], den: D(2, 8), rel: 'any', reduce: 'yes', int: true }),
  S(54, 'frac-chain-mul', 'Три дроби: множення, загальний випадок', { n: 3, seq: ['**'], kinds: ['fff'], den: D(2, 9), rel: 'any' }),
  S(55, 'frac-chain-div', 'Ланцюжок ділення', { n: 3, seq: ['//'], kinds: ['fff'], den: D(2, 6), denMax: 8, rel: 'any', int: true }),
  S(56, 'frac-chain-muldiv', 'Множення й ділення зліва направо', { n: 3, seq: ['*/', '/*'], kinds: ['fff'], den: D(2, 8), rel: 'any', int: true }),
  S(57, 'frac-bracket', 'Дужки з ±, потім множення', { n: 3, shape: ['brA'], seq: ['+*', '-*'], kinds: ['fff'], den: D(5, 12), rel: 'same', free: [2], freeDen: D(2, 6) }),
  S(58, 'frac-bracket', 'Дужки з ±, потім ділення', { n: 3, shape: ['brA'], seq: ['+/', '-/'], kinds: ['fff'], den: D(5, 12), rel: 'same', free: [2], freeDen: D(2, 6), int: true }),
  S(59, 'frac-order', 'Спершу множення, потім ±', { n: 3, shape: ['flat'], seq: ['*+', '*-'], kinds: ['fff'], den: D(2, 8), rel: 'mult' }),
  S(60, 'frac-bracket', 'Три-чотири дроби, дужки', { n: [3, 4], shape: ['brA', 'brB', 'brAB'], seq: ['+*', '-*', '+/', '-/', '*+', '*-', '+*+', '+*-', '-*+', '*+*', '+*/'], kinds: ['fff', 'ffff'], den: D(2, 8), rel: 'mult', int: true }),
  S(61, 'frac-review', 'Закріплення: чотири дії над двома дробами', { mix: [27, 34, 38, 45] }),
  S(62, 'frac-review', 'Закріплення: три дроби, різні дії', { mix: [48, 49, 54, 56, 59] }),
  S(63, 'frac-review', 'Закріплення: дроби з дужками', { mix: [57, 58, 60] }),
  S(64, 'frac-review', 'Фінал етапу 4: ланцюжки до чотирьох дробів', { mix: [52, 55, 58, 60] }),

  // ── Етап 5. Різні знаменники ──
  S(65, 'frac-add-unlike', '+, один знаменник кратний іншому', { seq: ['+'], den: D(2, 12), rel: 'mult', reduce: 'any' }),
  S(66, 'frac-add-unlike', '+, кратні знаменники, чисельники більші', { seq: ['+'], kinds: ['gg', 'gf', 'fg'], den: D(3, 12), rel: 'mult' }),
  S(67, 'frac-add-unlike', '+, кратні знаменники, сума більша за 1', { seq: ['+'], den: D(3, 12), rel: 'mult', res: 'gt1' }),
  S(68, 'frac-add-unlike', '+, знаменники без спільних дільників', { seq: ['+'], den: D(2, 9), rel: 'coprime', res: 'lt1' }),
  S(69, 'frac-add-unlike', '+, взаємно прості, чисельники більші', { seq: ['+'], kinds: ['gf', 'fg', 'gg'], den: D(3, 9), rel: 'coprime' }),
  S(70, 'frac-add-unlike', '+, знаменники мають спільний дільник; сума більша за 1', { seq: ['+'], den: D(4, 12), rel: 'common', res: 'gt1' }),
  S(71, 'frac-sub-unlike', '−, один знаменник кратний іншому', { seq: ['-'], den: D(2, 12), rel: 'mult' }),
  S(72, 'frac-sub-unlike', '−, знаменники без спільних дільників', { seq: ['-'], den: D(2, 9), rel: 'coprime' }),
  S(73, 'frac-sub-unlike', '−, загальний випадок', { seq: ['-'], den: D(3, 12), rel: 'any', rels: ['coprime', 'common', 'mult'] }),
  S(74, 'frac-mul-reduce', 'Множення: скорочуємо навхрест', { seq: ['*'], kinds: ['gg', 'gf'], den: D(3, 12), rel: 'any', reduce: 'yes' }),
  S(75, 'frac-div-reduce', 'Ділення: скорочуємо', { seq: ['/'], kinds: ['gg', 'gf'], den: D(3, 12), rel: 'any', reduce: 'yes', int: true }),
  S(76, 'frac-muldiv', 'Множення й ділення: більші числа', { seq: ['*', '/'], kinds: ['gg'], den: D(5, 12), rel: 'any', int: true }),
  S(77, 'frac-chain-unlike', 'Три дроби, різні знаменники: + +', { n: 3, seq: ['++'], den: D(2, 12), rel: 'mult', int: true }),
  S(78, 'frac-chain-unlike', 'Три дроби: + і − вперемішку', { n: 3, seq: ['+-', '-+'], den: D(2, 12), rel: 'mult' }),
  S(79, 'frac-chain-unlike', 'Три дроби, знаменники без спільних дільників', { n: 3, seq: ['+-', '-+', '--', '++'], den: D(2, 9), rel: 'coprime' }),
  S(80, 'frac-bracket-unlike', 'Дужки з різними знаменниками', { n: 3, shape: ['brA'], seq: ['+*', '-*', '+/', '-/'], kinds: ['fff'], den: D(2, 8), rel: 'coprime', rels: ['mult', 'coprime'], int: true }),
  S(81, 'frac-order-unlike', 'Порядок дій: × і ÷ перед + і −', { n: 3, shape: ['flat'], seq: ['+*', '-*', '+/', '-/', '*+', '*-'], kinds: ['fff'], den: D(2, 8), rel: 'any', int: true }),
  S(82, 'frac-bracket-unlike', 'Чотири операнди, дужки', { n: 4, shape: ['brAB', 'brA', 'brB', 'brM'], seq: ['+*-', '-/+', '+*+', '+/+', '-*+'], kinds: ['ffff'], den: D(2, 8), rel: 'mult', int: true }),
  S(83, 'frac-review', 'Закріплення: усі дії, різні знаменники', { mix: [67, 70, 73, 75] }),
  S(84, 'frac-review', 'Закріплення: три-чотири дроби, різні дії', { mix: [78, 79, 81] }),
  S(85, 'frac-review', 'Закріплення: дужки й порядок дій', { mix: [80, 81, 82] }),
  S(86, 'frac-review', 'Фінал етапу 5: чотири операнди', { mix: [79, 80, 82] }),

  // ── Етап 6. Дроби й цілі числа ──
  S(87, 'frac-int', 'Дріб ± ціле: додавання', { seq: ['+'], kinds: ['fi', 'if'], den: D(2, 8), imax: 4, form: 'mixed' }),
  S(88, 'frac-int', 'Ціле − дріб', { seq: ['-'], kinds: ['if'], den: D(2, 8), imax: 5, form: 'mixed' }),
  S(89, 'frac-int', 'Дріб × ціле: відповідь дріб або ціле', { seq: ['*'], kinds: ['fi', 'if'], den: D(2, 8), imax: 6, form: 'mixed', int: true, res: 'any' }),
  S(90, 'frac-int', 'Дріб × ціле: відповідь мішане число', { seq: ['*'], kinds: ['gi', 'ig'], den: D(3, 8), imax: 7, form: 'mixed', res: 'gt1', int: false }),
  S(91, 'frac-int', 'Ціле ÷ дріб', { seq: ['/'], kinds: ['if'], den: D(2, 8), imax: 6, form: 'mixed', int: true }),
  S(92, 'frac-int', 'Дріб ÷ ціле', { seq: ['/'], kinds: ['fi'], den: D(2, 8), imax: 6, form: 'mixed' }),
  S(93, 'frac-mixed', 'Мішане число ± дріб, один знаменник', { seq: ['+', '-'], kinds: ['mf', 'fm'], den: D(3, 9), rel: 'same', form: 'mixed' }),
  S(94, 'frac-mixed', 'Мішане ± мішане, один знаменник', { seq: ['+', '-'], kinds: ['mm'], den: D(3, 9), rel: 'same', form: 'mixed', int: true }),
  S(95, 'frac-mixed', 'Мішане + мішане, різні знаменники', { seq: ['+'], kinds: ['mm'], den: D(2, 6), rel: 'any', form: 'mixed' }),
  S(96, 'frac-mixed', 'Мішане − мішане, різні знаменники', { seq: ['-'], kinds: ['mm'], den: D(2, 6), rel: 'any', form: 'mixed' }),
  S(97, 'frac-mixed', 'Мішане × дріб або ціле', { seq: ['*'], kinds: ['mf', 'mi', 'fm', 'im'], den: D(2, 6), rel: 'any', imax: 5, form: 'mixed', int: true }),
  S(98, 'frac-mixed', 'Мішане ÷ дріб або ціле', { seq: ['/'], kinds: ['mf', 'mi', 'fm'], den: D(2, 6), rel: 'any', imax: 5, form: 'mixed', int: true }),
  S(99, 'frac-int-chain', 'Три числа: ціле й дроби в ряд', { n: 3, seq: ['++', '+-', '-+', '--'], kinds: ['ifg', 'fig', 'ffi', 'iff', 'gif'], den: D(2, 6), rel: 'mult', imax: 4, form: 'mixed', int: true }),
  S(100, 'frac-int-chain', 'Три числа: × і ± разом', { n: 3, shape: ['flat'], seq: ['*+', '+*', '*-', '-*'], kinds: ['ifg', 'ffi', 'fif', 'iff'], den: D(2, 6), rel: 'mult', imax: 4, form: 'mixed', int: true }),
  S(101, 'frac-int-bracket', 'Дужки з цілими й мішаними', { n: 3, shape: ['brA', 'brB'], seq: ['+*', '-*', '-/', '+/'], kinds: ['mff', 'ifm', 'mfi', 'ffi'], den: D(2, 6), rel: 'mult', imax: 4, form: 'mixed', int: true }),
  S(102, 'frac-int-bracket', 'Усе разом: цілі, мішані, дужки', { n: [3, 4], shape: ['brA', 'brB', 'brAB'], seq: ['+*', '-*', '-/', '+/', '+*-', '-*+', '+/+'], kinds: ['mff', 'ifm', 'mfi', 'mffi', 'ifmf'], den: D(2, 6), rel: 'mult', imax: 4, form: 'mixed', int: true, cap: 15 }),
  S(103, 'frac-review', 'Закріплення: мішані числа в ланцюжку', { mix: [93, 94, 99, 100], form: 'mixed' }),
  S(104, 'frac-review', 'Фінал етапу 6: мішані числа, дужки', { mix: [95, 96, 101, 102], form: 'mixed' }),

  // ── Етап 7. Від’ємні дроби ──
  S(105, 'frac-neg-add', 'Додатне + від’ємне, результат не менший за 0', { seq: ['+'], signs: ['+-'], den: D(3, 9), rel: 'same', res: 'nonneg', neg: true, form: 'mixed' }),
  S(106, 'frac-neg-add', 'Додатне + від’ємне, результат нижче нуля', { seq: ['+'], signs: ['+-'], den: D(3, 9), rel: 'same', res: 'neg', neg: true, form: 'mixed' }),
  S(107, 'frac-neg-sub', 'Менше − більше, різниця нижче нуля', { seq: ['-'], signs: ['++'], den: D(2, 9), rel: 'mult', res: 'neg', neg: true, form: 'mixed' }),
  S(108, 'frac-neg-add', 'Від’ємне + додатне', { seq: ['+'], signs: ['-+'], den: D(2, 9), rel: 'mult', neg: true, form: 'mixed' }),
  S(109, 'frac-neg-add', 'Від’ємне + від’ємне', { seq: ['+'], signs: ['--'], den: D(2, 9), rel: 'same', neg: true, form: 'mixed' }),
  S(110, 'frac-neg-sub', 'Мінус від’ємне', { seq: ['-'], signs: ['+-', '--'], den: D(2, 9), rel: 'mult', neg: true, form: 'mixed' }),
  S(111, 'frac-neg-unlike', 'Різні знаменники, одне число від’ємне', { seq: ['+', '-'], signs: ['-+', '+-'], den: D(2, 8), rel: 'coprime', neg: true, form: 'mixed' }),
  S(112, 'frac-neg-unlike', 'Різні знаменники: обидва від’ємні або мінус від’ємне', { seq: ['+', '-'], signs: ['--', '+-', '++'], den: D(2, 8), rel: 'any', neg: true, form: 'mixed', res: 'any' }),
  S(113, 'frac-neg-mul', 'Множення з від’ємними', { seq: ['*'], signs: ['-+', '+-', '--'], kinds: ['ff'], den: D(2, 8), rel: 'any', neg: true, form: 'mixed', int: true }),
  S(114, 'frac-neg-div', 'Ділення з від’ємними', { seq: ['/'], signs: ['-+', '+-', '--'], kinds: ['ff'], den: D(2, 8), rel: 'any', neg: true, form: 'mixed', int: true }),
  S(115, 'frac-neg-mixed', 'Від’ємні, цілі й мішані: ±', { seq: ['+', '-'], signs: ['-+', '+-', '--'], kinds: ['mi', 'im', 'mf', 'fm', 'mm'], den: D(2, 6), rel: 'any', imax: 4, neg: true, form: 'mixed', int: true }),
  S(116, 'frac-neg-mixed', 'Від’ємні, цілі й мішані: × ÷', { seq: ['*', '/'], signs: ['-+', '+-', '--'], kinds: ['mi', 'im', 'mf', 'fi', 'if'], den: D(2, 6), rel: 'any', imax: 4, neg: true, form: 'mixed', int: true }),
  S(117, 'frac-neg-chain', 'Ланцюжки з від’ємними', { n: 3, seq: ['++', '+-', '-+', '--'], neg: true, kinds: ['fff'], den: D(2, 8), rel: 'mult', form: 'mixed' }),
  S(118, 'frac-neg-bracket', 'Дужки з від’ємними', { n: 3, shape: ['brA', 'brB'], seq: ['+*', '-*', '+/', '-/'], neg: true, kinds: ['fff', 'ffi'], den: D(2, 8), rel: 'mult', imax: 8, form: 'mixed', int: true }),
  S(119, 'frac-neg-mixed', 'Усе разом: від’ємні, мішані, цілі', { n: 3, shape: ['flat', 'brA', 'brB'], seq: ['+*', '-*', '*+', '-/', '+/', '+-', '-+'], neg: true, kinds: ['mff', 'ifm', 'fif', 'ffi', 'mfi'], den: D(2, 6), rel: 'mult', imax: 4, form: 'mixed', int: true, cap: 15 }),
  S(120, 'frac-neg-bracket', 'Фінал: чотири операнди, дужки, мінус', { n: 4, shape: ['brAB', 'brA', 'brB', 'brM'], seq: ['+*-', '-/+', '+*+', '+/-', '-*+'], neg: true, kinds: ['ffff', 'fffi', 'mfff'], den: D(2, 6), rel: 'mult', imax: 4, form: 'mixed', int: true, cap: 16 }),
];
const BY_LEVEL = new Map(SPECS.map((s) => [s.lv, s]));

// ───────────────────────── Числа ─────────────────────────
const term = (q, kind) => ({ q, kind });
const coprimeNum = (r, d, lo, hi) => {
  const cand = D(lo, hi).filter((n) => gcd(n, d) === 1);
  return cand.length ? pick(r, cand) : null;
};

/** Пари знаменників за зв’язком. */
function denPair(r, dens, rel) {
  const all = [];
  for (const a of dens) for (const b of dens) if (a !== b) all.push([a, b]);
  const ok = {
    mult: ([a, b]) => a % b === 0 || b % a === 0,
    coprime: ([a, b]) => gcd(a, b) === 1,
    common: ([a, b]) => gcd(a, b) > 1 && a % b !== 0 && b % a !== 0,
    any: () => true,
  }[rel];
  const list = all.filter(ok);
  return list.length ? pick(r, list) : null;
}

function makeTerm(r, ch, d, S) {
  const imax = S.imax ?? 6;
  switch (ch) {
    case 'i': return term(Q(ri(r, 2, imax)), 'int');
    case 'u': return term(Q(1, d), 'frac');
    case 'f': { const n = coprimeNum(r, d, 1, d - 1); return n && term(Q(n, d), 'frac'); }
    case 'g': { const n = coprimeNum(r, d, 2, d - 1); return n && term(Q(n, d), 'frac'); }
    case 'p': { const n = coprimeNum(r, d, d + 1, 2 * d - 1); return n && term(Q(n, d), 'frac'); }
    case 'm': { const n = coprimeNum(r, d, 1, d - 1); return n && term(Q(ri(r, 1, 3) * d + n, d), 'mixed'); }
    default: throw new Error('kind ' + ch);
  }
}

// ───────────────────────── Вирази ─────────────────────────
const SYM = { '+': '+', '-': MINUS, '*': '×', '/': '÷' };
/** Токени виразу за формою дужок. */
function layout(shape, terms, ops) {
  const n = terms.length;
  const t = (i) => ({ k: 'n', t: terms[i] });
  const o = (i) => ({ k: 'o', o: ops[i] });
  const out = [];
  const push = (...xs) => out.push(...xs);
  if (shape === 'flat' || n === 2) {
    terms.forEach((_, i) => { if (i) push(o(i - 1)); push(t(i)); });
    return out;
  }
  const groups = { brA: [[0, 1]], brB: [[n - 2, n - 1]], brM: [[1, 2]], brAB: [[0, 1], [2, 3]] }[shape];
  if (!groups || (shape === 'brAB' && n !== 4) || (shape === 'brM' && n !== 4)) return null;
  terms.forEach((_, i) => {
    if (i) push(o(i - 1));
    if (groups.some(([a]) => a === i)) push({ k: '(' });
    push(t(i));
    if (groups.some(([, b]) => b === i)) push({ k: ')' });
  });
  return out;
}

/** Обчислення з пріоритетом і дужками; повертає значення та кроки у порядку виконання. */
function evaluate(tokens, noBrackets = false) {
  const toks = noBrackets ? tokens.filter((x) => x.k !== '(' && x.k !== ')') : tokens;
  let i = 0;
  const steps = [];
  const step = (op, x, y, depth) => {
    if (op === '/' && y.n === 0) throw new Error('div0');
    const res = op === '+' ? qadd(x, y) : op === '-' ? qsub(x, y) : op === '*' ? qmul(x, y) : qdiv(x, y);
    steps.push({ op, x, y, res, depth });
    return res;
  };
  const atom = (depth) => {
    const x = toks[i++];
    if (x.k === '(') {
      const v = sum(depth + 1);
      i++; // )
      return v;
    }
    return x.t.q;
  };
  const prod = (depth) => {
    let v = atom(depth);
    while (toks[i] && toks[i].k === 'o' && (toks[i].o === '*' || toks[i].o === '/')) {
      const op = toks[i++].o;
      v = step(op, v, atom(depth), depth);
    }
    return v;
  };
  const sum = (depth) => {
    let v = prod(depth);
    while (toks[i] && toks[i].k === 'o' && (toks[i].o === '+' || toks[i].o === '-')) {
      const op = toks[i++].o;
      v = step(op, v, prod(depth), depth);
    }
    return v;
  };
  const value = sum(0);
  return { value, steps };
}

const needsOrder = (tokens) => {
  if (tokens.some((x) => x.k === '(')) return true;
  const ops = tokens.filter((x) => x.k === 'o').map((x) => x.o);
  return ops.some((o) => o === '*' || o === '/') && ops.some((o) => o === '+' || o === '-');
};

/** Запис числа в паку: `3`, `3/4`, `1:1/2`, `-3/4`. */
function compactTerm(t) {
  const { q } = t;
  const s = q.n < 0 ? '-' : '';
  const n = Math.abs(q.n);
  if (q.d === 1) return s + n;
  if (t.kind === 'mixed') return `${s}${Math.floor(n / q.d)}:${n % q.d}/${q.d}`;
  return `${s}${n}/${q.d}`;
}
function compactAnswer(q, form) {
  const s = q.n < 0 ? '-' : '';
  const n = Math.abs(q.n);
  if (q.d === 1) return `${s}${n}`;
  if (form === 'mixed' && n > q.d) return `${s}${Math.floor(n / q.d)}:${n % q.d}/${q.d}`;
  return `${s}${n}/${q.d}`;
}
const exprText = (tokens) =>
  tokens
    .map((x) => (x.k === 'n' ? compactTerm(x.t) : x.k === 'o' ? x.o : x.k))
    .join(' ');

// ───────────────────────── Бал складності ─────────────────────────
const lenOf = (n) => String(Math.abs(n)).length;
const sgn = (q) => (q.n > 0 ? 1 : q.n < 0 ? -1 : 0);
function scoreExpr(tokens, terms, steps) {
  const nums = terms.length;
  let score = 0.5 + 0.6 * Math.max(0, nums - 2);
  for (const s of steps) {
    score += L.stepCost('frac', SYM[s.op], s.x, s.y);
    if (s.op === '-' && s.y.n < 0) score += 0.8;
    if ((s.op === '+' || s.op === '-') && sgn(s.x) !== 0 && sgn(s.res) !== 0 && sgn(s.x) !== sgn(s.res)) score += 0.8;
  }
  score += 0.6 * terms.filter((t) => t.kind === 'mixed').length;
  score += 0.6 * tokens.filter((x) => x.k === '(').length;
  if (needsOrder(tokens)) score += 0.8;
  if (terms.some((t) => t.q.n < 0)) score += 0.6;
  const mag = Math.max(...terms.map((t) => Math.max(lenOf(t.q.n), lenOf(t.q.d))), ...steps.map((s) => Math.max(lenOf(s.res.n), lenOf(s.res.d))));
  score += 0.3 * Math.max(0, mag - 2);
  return L.round1(score);
}

/** Чи скорочується крок (сирий результат має спільний дільник чисельника й знаменника). */
function reducible({ op, x, y }) {
  if (x.d === 1 && y.d === 1) return false;
  let n, d;
  if (op === '+' || op === '-') {
    d = lcm(x.d, y.d);
    n = x.n * (d / x.d) + (op === '+' ? 1 : -1) * y.n * (d / y.d);
  } else if (op === '*') {
    n = x.n * y.n;
    d = x.d * y.d;
  } else {
    n = x.n * y.d;
    d = x.d * y.n;
  }
  n = Math.abs(n);
  d = Math.abs(d);
  return n !== 0 && gcd(n, d) > 1;
}

// ───────────────────────── Кандидат ─────────────────────────
function inClass(v, res) {
  switch (res) {
    case 'lt1': return v.n > 0 && v.n < v.d;
    case 'eq1': return v.n === 1 && v.d === 1;
    case 'gt1': return v.n > v.d && v.d !== 1 ? true : v.n > v.d;
    case 'int': return v.d === 1 && v.n !== 0;
    case 'frac': return v.d !== 1;
    case 'neg': return v.n < 0;
    case 'nonneg': return v.n >= 0;
    default: return true;
  }
}

function pickSigns(r, S, n) {
  if (S.signs && S.signs.length) {
    const ok = S.signs.filter((s) => s.length === n);
    return pick(r, ok.length ? ok : S.signs).slice(0, n).split('');
  }
  const sg = Array.from({ length: n }, () => (r() < 0.45 ? '-' : '+'));
  if (!sg.includes('-')) sg[ri(r, 0, n - 1)] = '-';
  return sg;
}

function candidate(S, r) {
  const n = Array.isArray(S.n) ? ri(r, S.n[0], S.n[1]) : (S.n ?? 2);
  const seqs = S.seq?.filter((q) => q.length === n - 1);
  const ops = seqs?.length ? pick(r, seqs).split('') : Array.from({ length: n - 1 }, () => pick(r, S.ops ?? ['+']));
  const kindOpts = S.kinds?.filter((k) => k.length === n);
  const kinds = (kindOpts?.length ? pick(r, kindOpts) : 'f'.repeat(n)).split('');
  const shape = pick(r, S.shape ?? ['flat']);
  const dens = S.den;
  const rel = S.rels ? pick(r, S.rels) : S.rel ?? 'any';
  const free = new Set(S.free ?? []);
  // знаменники
  const fracIdx = kinds.map((k, i) => (k === 'i' ? -1 : i)).filter((i) => i >= 0);
  const bound = fracIdx.filter((i) => !free.has(i));
  const d = new Array(n).fill(1);
  if (rel === 'same' || bound.length <= 1) {
    const one = pick(r, dens);
    bound.forEach((i) => (d[i] = one));
  } else if (rel === 'any') {
    bound.forEach((i) => (d[i] = pick(r, dens)));
  } else {
    const pair = denPair(r, dens, rel);
    if (!pair) return null;
    bound.forEach((i) => (d[i] = pick(r, pair)));
    if (new Set(bound.map((i) => d[i])).size < 2) d[bound[bound.length - 1]] = pair[0] === d[bound[0]] ? pair[1] : pair[0];
  }
  free.forEach((i) => {
    if (kinds[i] !== 'i') d[i] = pick(r, S.freeDen ?? dens);
  });
  let terms = [];
  for (let i = 0; i < n; i++) {
    const t = makeTerm(r, kinds[i], d[i], S);
    if (!t) return null;
    terms.push(t);
  }
  if (S.recip && n === 2 && ops[0] === '*' && r() < S.recip && terms[0].kind === 'frac') terms[1] = term(Q(terms[0].q.d, terms[0].q.n), terms[0].q.d > terms[0].q.n ? 'frac' : 'frac');
  if (S.neg || S.signs) {
    const sg = pickSigns(r, S, n);
    terms = terms.map((t, i) => (sg[i] === '-' ? { ...t, q: qneg(t.q) } : t));
  }
  const tokens = layout(shape, terms, ops);
  if (!tokens) return null;
  let ev;
  try { ev = evaluate(tokens); } catch { return null; }
  const { value, steps } = ev;
  // дужки мусять міняти відповідь
  if (tokens.some((x) => x.k === '(')) {
    try {
      const flat = evaluate(tokens, true).value;
      if (flat.n === value.n && flat.d === value.d) return null;
    } catch { return null; }
  }
  const allowNeg = S.neg || S.signs;
  if (!allowNeg && (value.n < 0 || steps.some((s) => s.res.n < 0))) return null;
  if (S.zero) { if (value.n !== 0) return null; }
  else if (value.n === 0) return null;
  if (!S.zero && steps.some((s) => s.res.n === 0)) return null;
  const res = S.res ?? 'any';
  if (!S.zero && !inClass(value, res)) return null;
  if (value.d === 1 && !S.zero && !(S.int || res === 'eq1' || res === 'int')) return null;
  if (Math.abs(value.n) > (S.maxN ?? 60) || value.d > (S.maxD ?? 60)) return null;
  if (steps.some((s) => Math.abs(s.res.n) > 150 || s.res.d > 150)) return null;
  if (S.form === 'mixed' && Math.floor(Math.abs(value.n) / value.d) > 20) return null;
  const red = steps.map(reducible);
  if (S.reduce === 'no' && red.some(Boolean)) return null;
  if (S.reduce === 'yes' && !red.some(Boolean)) return null;
  const text = exprText(tokens);
  const form = S.form ?? 'frac';
  const brackets = tokens.some((x) => x.k === '(');
  const cap = S.cap ?? (brackets || needsOrder(tokens) || allowNeg || terms.some((t) => t.kind === 'mixed') ? 14 : 10 + Math.max(0, n - 2));
  const score = scoreExpr(tokens, terms, steps);
  if (score > cap) return null;
  return { expr: text, answer: compactAnswer(value, form), score, sig: `${ops.join('')}|${shape}|${kinds.join('')}|${(S.signs ? terms.map((t) => (t.q.n < 0 ? '-' : '+')).join('') : '')}`, n, value };
}

// ───────────────────────── Пул рівня і вибір ─────────────────────────
function resolveSpec(S) {
  if (!S.mix) return [S];
  return S.mix.map((lv) => resolveSpec(BY_LEVEL.get(lv))).flat().map((m) => ({ ...m, form: S.form ?? m.form }));
}

function poolFor(S, extraDen = 0) {
  const specs = resolveSpec(S).map((m) => (extraDen && m.denMax ? { ...m, den: D(Math.min(...m.den), Math.min(m.denMax, Math.max(...m.den) + extraDen)) } : m));
  const r = rng(hash(`${S.lv}:${extraDen}`));
  const seen = new Map();
  for (let t = 0; t < POOL_TRIES && seen.size < POOL_MAX; t++) {
    const m = specs[t % specs.length];
    const c = candidate(m, r);
    if (c && !seen.has(c.expr)) seen.set(c.expr, c);
  }
  return [...seen.values()].sort((a, b) => a.score - b.score || a.expr.localeCompare(b.expr));
}

const USED = new Set();
const norm = (e) => e.replace(/\s+/g, '');

function takeNear(pool, target, taken, sig) {
  // найближчий за балом, не використаний, найкраще — того ж виду
  const rank = (c) => Math.abs(c.score - target) + (sig && c.sig !== sig ? 0.35 : 0);
  let best = null;
  for (const c of pool) {
    if (USED.has(norm(c.expr)) || taken.has(c.expr)) continue;
    if (best === null || rank(c) < rank(best)) best = c;
  }
  return best;
}

function buildLevel(S) {
  let pool = poolFor(S);
  const need = 2 * NEW + 4;
  const maxExtra = S.mix ? 0 : S.denMax ? S.denMax - Math.max(...S.den) : 0;
  for (let extra = 1; pool.filter((c) => !USED.has(norm(c.expr))).length < need && extra <= maxExtra; extra++) pool = poolFor(S, extra);
  const free = pool.filter((c) => !USED.has(norm(c.expr)));
  if (free.length < 2 * NEW) throw new Error(`рівень ${S.lv} («${S.name}»): у пулі лише ${free.length} нових завдань`);
  const taken = new Set();
  const news = [];
  for (let k = 0; k < NEW; k++) {
    const target = free[Math.min(free.length - 1, Math.round(((k + 0.5) / NEW) * (free.length - 1)))].score;
    const c = takeNear(free, target, taken);
    taken.add(c.expr);
    news.push(c);
  }
  news.sort((a, b) => a.score - b.score);
  const sides = [];
  for (const c of news) {
    const twin = takeNear(free, c.score, taken, c.sig);
    taken.add(twin.expr);
    sides.push(twin);
  }
  for (const c of [...news, ...sides]) USED.add(norm(c.expr));
  return { news, sides, pool: free.length };
}

// ───────────────────────── Перевірка ─────────────────────────
function checkRow(row, S) {
  // Незалежно: читаємо ТЕКСТ рядка й рахуємо його числами JS.
  const js = row.expr
    .split(' ')
    .map((tok) => {
      if (tok === '+' || tok === '-' || tok === '*' || tok === '/' || tok === '(' || tok === ')') return tok;
      const m = /^(-?)(?:(\d+):)?(\d+)(?:\/(\d+))?$/.exec(tok);
      if (!m) throw new Error(`не число: ${tok} у ${row.expr}`);
      const v = (m[2] ? Number(m[2]) : 0) + (m[4] ? Number(m[3]) / Number(m[4]) : Number(m[3]));
      return m[1] ? `(-${v})` : `(${v})`;
    })
    .join(' ');
  const got = Function(`"use strict"; return (${js});`)();
  const am = /^(-?)(?:(\d+):)?(\d+)(?:\/(\d+))?$/.exec(row.answer);
  const want = (am[1] ? -1 : 1) * ((am[2] ? Number(am[2]) : 0) + (am[4] ? Number(am[3]) / Number(am[4]) : Number(am[3])));
  if (Math.abs(got - want) > 1e-9) throw new Error(`рівень ${S.lv}: ${row.expr} = ${row.answer}, а JS рахує ${got}`);
  // жодного нескороченого дробу в записі
  for (const tok of row.expr.split(' ').concat(row.answer)) {
    const m = /(\d+)\/(\d+)$/.exec(tok);
    if (m && gcd(Number(m[1]), Number(m[2])) !== 1) throw new Error(`рівень ${S.lv}: нескорочений дріб ${tok}`);
  }
}

// ───────────────────────── Збирання ─────────────────────────
export function build() {
  const levels = [];
  const problems = [];
  for (const S of SPECS) {
    try {
      const { news, sides, pool } = buildLevel(S);
      const rows = (list) => list.map((c) => ({ expr: c.expr, answer: c.answer, score: c.score }));
      [...rows(news), ...rows(sides)].forEach((row) => checkRow(row, S));
      levels.push({ level: S.lv - FIRST_LEVEL + 1, global: S.lv, cat: S.cat, name: S.name, pool, new: rows(news), side: rows(sides) });
    } catch (e) {
      problems.push(e.message);
    }
  }
  if (problems.length) throw new Error(`${problems.length} рівнів не зібралося:\n- ${problems.join('\n- ')}`);
  return levels;
}

const pretty = (e) =>
  e
    .replace(/ \* /g, ' × ')
    .replace(/ \/ /g, ' ÷ ')
    .replace(/ - /g, ' − ')
    .replace(/(^| |\()-(\d)/g, '$1−$2')
    .replace(/(\d+):(\d+\/\d+)/g, '$1 $2');
const prettyAns = (a) => pretty(a).replace(/(\d+):(\d+\/\d+)/, '$1 $2');

function table(levels) {
  const lines = ['| Рівень | Що відкриває | Бали (5 нових) | Приклади (відповідь порахована точними дробами) |', '| --- | --- | --- | --- |'];
  for (const l of levels) {
    const ex = [0, 2, 4].map((i) => `${pretty(l.new[i].expr)} = ${prettyAns(l.new[i].answer)}`).join('; ');
    lines.push(`| ${l.global} | ${l.name} | ${l.new.map((c) => c.score.toFixed(1)).join(' · ')} | ${ex} |`);
  }
  return lines.join('\n');
}

function summary(levels) {
  const out = [];
  let prev = null;
  for (const l of levels) {
    const avg = l.new.reduce((s, c) => s + c.score, 0) / NEW;
    out.push(`${String(l.global).padStart(3)}  пул ${String(l.pool).padStart(3)}  середній бал ${avg.toFixed(1)}  [${l.new.map((c) => c.score.toFixed(1)).join(' ')}]  ${l.name}`);
    prev = avg;
  }
  return out.join('\n');
}

function toTs(levels) {
  const q = (list) => '[' + list.map((c) => `'${c.expr}|${c.answer}'`).join(',') + ']';
  const rows = levels.map((l) => `    { cat: '${l.cat}', new: ${q(l.new)}, side: ${q(l.side)} },`);
  return `import type { PackArithmetic } from '@/core/game/content/pack';

/**
 * «fractions», steps 23–120 of «Смачні Дроби» — made by docs/games/not_implemented/смачні_дроби/build/pack.mjs; do not edit by hand.
 * Level 1 of this pack is step ${FIRST_LEVEL} of the game (\`FRACTIONS_PACK_FROM\` in generators/arithmetic.ts); the intros are the game's own (\`fractions.intros\`).
 */
export const PACK: PackArithmetic = {
  steps: ${levels.length},
  intros: [],
  levels: [
${rows.join('\n')}
  ],
};
`;
}

if (fileURLToPath(import.meta.url) === path.resolve(process.argv[1] ?? '')) {
  const args = process.argv.slice(2);
  const levels = build();
  const total = levels.reduce((s, l) => s + l.new.length + l.side.length, 0);
  console.log(summary(levels));
  console.log(`\n${levels.length} рівнів, ${total} завдань, усі різні: ${USED.size === total}`);
  const at = args.indexOf('--write-doc');
  if (at >= 0) {
    const file = path.resolve(HERE, args[at + 1]);
    const doc = readFileSync(file, 'utf8');
    if (!doc.includes('<!-- table:start -->')) throw new Error('у документі немає маркерів table:start / table:end');
    writeFileSync(file, doc.replace(/<!-- table:start -->[\s\S]*?<!-- table:end -->/, () => `<!-- table:start -->\n${table(levels)}\n<!-- table:end -->`));
    console.log(`таблицю рівнів записано в ${file}`);
  }
  if (args.includes('--import')) {
    mkdirSync(path.resolve(HERE, '../pack'), { recursive: true });
    writeFileSync(path.resolve(HERE, '../pack/fractions.json'), JSON.stringify({ format: 'arithmetic-pack v1', game: 'fractions', steps: levels.length, tasksPerLevel: 10, levels }, null, 1));
    const out = path.resolve(HERE, '../../../../../game/src/games/math/content/fractions.ts');
    writeFileSync(out, toTs(levels));
    console.log(`записано ${out}`);
  }
}
