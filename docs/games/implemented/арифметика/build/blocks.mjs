// Блоки рівнів (рецепти). Один блок = кілька рівнів одного виду; складність усередині росте плавно.
export const GROUPS = {
  A: 'A. Цілі числа',
  An: 'A−. Цілі числа: від’ємні (ліфт)',
  B: 'B. Десяткові числа',
  Bn: 'B−. Десяткові числа: від’ємні',
  C: 'C. Звичайні дроби',
  Cn: 'C−. Звичайні дроби: від’ємні',
  D: 'D. Різні типи разом',
  Dn: 'D−. Різні типи: від’ємні',
  E: 'E. Вирази: порядок дій і дужки',
};
export const ORDER = ['A', 'An', 'B', 'Bn', 'C', 'Cn', 'D', 'Dn'];

const B = (id, g, lv, cat, title, desc, R) => ({ id, g, lv, cat, title, desc, R });
const ALL_ADD = ['nc', 'cr', 'bn'];
const ALL_SUB = ['pp', 'np', 'pn', 'nn'];
const NEG = (pat, patSub, extra) => ({ neg: true, pat, patSub, t: 'int', ...extra });
const I3 = ['nc', 'cr', 'bn'];

// ---------- додавання і віднімання (спільні рецепти) ----------
export const ASBLOCKS = [
  B('a1', 'A', 5, 'int-10', 'Числа до 10', 'числа 1…9, результат не більший за 10; від двох до чотирьох чисел', { t: 'int', lo: 1, hi: 9, cap: 10, sumMin: 2, nmin: 2, nmax: 4 }),
  B('a2', 'A', 2, 'int-20', '11–20 без переходу через десяток', 'десяток + одиниці: 12 + 5, 18 − 3', { t: 'int', lo: 1, hi: 19, cap: 20, sumMin: 11, carry: 'no' }),
  B('a3', 'A', 2, 'int-carry', '11–20 із переходом через десяток', 'одиниці виходять за 9: 8 + 7, 15 − 8', { t: 'int', lo: 2, hi: 9, cap: 20, sumMin: 11, carry: 'yes' }),
  B('a4', 'A', 2, 'int-100', 'Круглі десятки', 'числа 10…90 з однією значущою цифрою, результат до 100', { t: 'int', lo: 10, hi: 90, round: 1, cap: 100, sumMin: 20 }),
  B('a5', 'A', 4, 'int-100', '10–100 без переходу', 'десятки до десятків, одиниці до одиниць; два-три числа', { t: 'int', lo: 1, hi: 99, cap: 100, sumMin: 21, carry: 'no', nmax: 3 }),
  B('a6', 'A', 5, 'int-carry', '10–100 із переходом через десяток', 'у розряді одиниць виходить більше 9; два-три числа', { t: 'int', lo: 2, hi: 99, cap: 100, sumMin: 21, carry: 'yes', nmax: 3 }),
  B('a7', 'A', 3, 'int-chain', '10–100: три-п’ять чисел', 'довгий ланцюжок у межах 100', { t: 'int', lo: 2, hi: 60, cap: 100, sumMin: 21, nmin: 3, nmax: 5 }),
  B('a8', 'A', 3, 'int-1000', 'Сотні: круглі й майже круглі', 'числа 100…900 не більш як з двома значущими цифрами: 300 + 400, 250 + 130', { t: 'int', lo: 100, hi: 900, round: 2, cap: 1000, sumMin: 200 }),
  B('a9', 'A', 4, 'int-1000', '100–1 000 без переходу', 'трицифрові числа, два-три числа', { t: 'int', lo: 1, hi: 999, cap: 1000, sumMin: 101, carry: 'no', nmax: 3 }),
  B('a10', 'A', 4, 'int-carry', '100–1 000 із переходом', 'перехід через десяток і/або сотню; два-чотири числа', { t: 'int', lo: 1, hi: 999, cap: 1000, sumMin: 101, carry: 'yes', nmax: 4 }),
  B('a11', 'A', 3, 'int-10000', 'Тисячі й сотні', 'числа до 10 000 не більш як з двома значущими цифрами: 2 500 + 1 300', { t: 'int', lo: 1000, hi: 9000, round: 2, cap: 10000, sumMin: 2000 }),
  B('a12', 'A', 3, 'int-10000', '1 000–10 000: три значущі цифри', '3 450 + 200, 1 250 + 2 300 + 400; два-три числа', { t: 'int', lo: 100, hi: 9000, round: 3, cap: 10000, sumMin: 1100, nmax: 3 }),
  B('a13', 'A', 3, 'int-10000', '1 000–10 000: будь-які числа', 'чотирицифрові числа без обмежень, два-чотири числа', { t: 'int', lo: 100, hi: 9999, round: 4, cap: 10000, sumMin: 1100, nmax: 4 }),
  B('a14', 'A', 3, 'int-big', '10 000–1 000 000: круглі', 'числа до мільйона не більш як з двома значущими цифрами: 25 000 + 40 000', { t: 'int', lo: 10000, hi: 900000, round: 2, cap: 1000000, sumMin: 20000 }),
  B('a15', 'A', 4, 'int-big', '10 000–1 000 000: ланцюжки', 'два-п’ять чисел від тисячі до мільйона, не більш як з двома значущими цифрами', { t: 'int', lo: 1000, hi: 900000, round: 2, cap: 1000000, sumMin: 20000, nmax: 5 }),

  B('n1', 'An', 2, 'neg-10', 'Ліфт: не перетинаємо нуль', 'числа −10…10; відповідь з тим самим знаком, що й більше за модулем число: −5 + 3, 6 + (−2)', NEG(['nc'], ['pp'], { lo: 1, hi: 9, cap: 10 })),
  B('n2', 'An', 3, 'neg-10', 'Ліфт: через нуль', 'ліфт перетинає перший поверх: 2 + (−7), −3 + 5; три числа з третього рівня блоку', NEG(['nc', 'cr'], ['pp', 'np'], { lo: 1, hi: 9, cap: 10, nmax: 3 })),
  B('n3', 'An', 3, 'neg-10', 'Два спуски поспіль; мінус на мінус', 'додаємо два від’ємні: −3 + (−4); віднімаємо від’ємне: 4 − (−2)', NEG(['bn', 'bn', 'bn', 'nc', 'cr'], ['pn', 'nn'], { lo: 1, hi: 9, cap: 10, nmax: 3 })),
  B('n4', 'An', 3, 'neg-100', '−100…100: круглі десятки', 'ліфт зі «стрибками» по десять поверхів', NEG(I3, ALL_SUB, { lo: 10, hi: 90, round: 1, cap: 100 })),
  B('n5', 'An', 3, 'neg-100', '−100…100: двоцифрові', 'двоцифрові від’ємні й додатні, з перетином нуля', NEG(I3, ALL_SUB, { lo: 2, hi: 99, cap: 100, nmax: 3 })),
  B('n6', 'An', 2, 'neg-chain', '−100…100: три-п’ять чисел', 'довгі ланцюжки з різними знаками', NEG(I3, ALL_SUB, { lo: 2, hi: 60, cap: 100, nmin: 3, nmax: 5 })),
  B('n7', 'An', 3, 'neg-1000', '−1 000…1 000: круглі', 'сотні та майже круглі числа', NEG(I3, ALL_SUB, { lo: 100, hi: 900, round: 2, cap: 1000, nmax: 3 })),
  B('n8', 'An', 3, 'neg-1000', '−1 000…1 000: будь-які', 'трицифрові числа, два-чотири числа', NEG(I3, ALL_SUB, { lo: 1, hi: 999, cap: 1000, nmax: 4 })),
  B('n9', 'An', 4, 'neg-10000', '−10 000…10 000', 'не більш як три значущі цифри', NEG(I3, ALL_SUB, { lo: 100, hi: 9000, round: 3, cap: 10000, nmax: 4 })),
  B('n10', 'An', 4, 'neg-big', '−1 000 000…1 000 000', 'круглі числа, висота гір і глибина океану', NEG(I3, ALL_SUB, { lo: 1000, hi: 900000, round: 2, cap: 1000000, nmax: 4 })),

  B('b1', 'B', 3, 'dec-1', 'Десяті, менше одиниці', 'числа 0,1…0,9, результат менший за 1', { t: 'dec', p: 1, ihi: 0, sumcls: 'lt1', nmax: 3 }),
  B('b2', 'B', 3, 'dec-1', 'Десяті через ціле', 'дробові частини разом дають більше за 1: 0,8 + 0,7; 2,5 + 1,7', { t: 'dec', p: 1, ihi: 5, over1: 'yes', cap: 20 }),
  B('b3', 'B', 4, 'dec-1', 'Ціле та десяткове', '3 + 0,5; 2,5 + 4 − 1,2; один знак після коми', { t: 'dec', p: 1, ihi: 9, whole: true, cap: 50, nmax: 3 }),
  B('b4', 'B', 4, 'dec-2', 'Соті', '1–2 знаки, коми одна під одною: 0,25 + 0,5; 1,45 + 2,3', { t: 'dec', p: 2, mixP: true, ihi: 5, cap: 50, nmax: 3 }),
  B('b5', 'B', 3, 'dec-2', 'Соті з цілими, три-чотири числа', 'різна кількість знаків, цілі в прикладі', { t: 'dec', p: 2, mixP: true, ihi: 20, whole: true, cap: 100, nmin: 3, nmax: 4 }),
  B('b6', 'B', 3, 'dec-3', 'Тисячні', 'до трьох знаків, «зручні» кінцівки: 0,125 + 0,375', { t: 'dec', p: 3, mixP: true, nice: true, ihi: 3, cap: 50, nmax: 3 }),
  B('b7', 'B', 3, 'dec-3', 'Тисячні з цілими, три-чотири числа', 'різна кількість знаків, цілі в прикладі', { t: 'dec', p: 3, mixP: true, nice: true, ihi: 20, whole: true, cap: 100, nmin: 3, nmax: 4 }),
  B('b8', 'B', 3, 'dec-4', 'Чотири знаки після коми', 'найбільша точність: 0,0125 + 0,0375', { t: 'dec', p: 4, nice: true, ihi: 2, cap: 20 }),
  B('b9', 'B', 4, 'dec-4', 'Усе разом: до чотирьох знаків', '1–4 знаки, цілі, три-п’ять чисел', { t: 'dec', p: 4, mixP: true, nice: true, ihi: 10, whole: true, cap: 100, nmin: 3, nmax: 5, maxScore: 16 }),

  B('bn1', 'Bn', 4, 'dec-neg', 'Від’ємні десяті', 'ліфт зі шкалою в десятих: −0,5 + 0,3', NEG(I3, ALL_SUB, { t: 'dec', p: 1, ihi: 5, cap: 30 })),
  B('bn2', 'Bn', 4, 'dec-neg', 'Від’ємні соті', 'різна кількість знаків, три числа', NEG(I3, ALL_SUB, { t: 'dec', p: 2, mixP: true, ihi: 10, cap: 50, nmax: 3 })),
  B('bn3', 'Bn', 3, 'dec-neg', 'Від’ємні тисячні', '«зручні» кінцівки', NEG(I3, ALL_SUB, { t: 'dec', p: 3, mixP: true, nice: true, ihi: 3, cap: 30, nmax: 3 })),
  B('bn4', 'Bn', 4, 'dec-neg', 'Від’ємні до чотирьох знаків', 'три-чотири числа', NEG(I3, ALL_SUB, { t: 'dec', p: 4, mixP: true, nice: true, ihi: 5, cap: 30, nmin: 3, nmax: 4, maxScore: 16 })),

  B('c1', 'C', 4, 'frac-same', 'Однакові знаменники', 'чисельники додаємо (віднімаємо), знаменник той самий; відповідь не скорочується', { t: 'frac', den: 'same', dmax: 12, sumcls: 'lt1', noReduce: true }),
  B('c2', 'C', 4, 'frac-same', 'Однакові знаменники: скорочення', 'додавання: сума ≥ 1, показуємо мішане число; віднімання: відповідь скорочується', { t: 'frac', den: 'same', dmax: 12, sumcls: 'ge1', nmax: 3, cap: 12 }),
  B('c3', 'C', 6, 'frac-multiple', 'Один знаменник кратний іншому', '1/2 + 1/4, 5/6 − 1/3; два-три дроби', { t: 'frac', den: 'multiple', nmax: 3, cap: 12 }),
  B('c4', 'C', 5, 'frac-unlike', 'Різні знаменники, спільний — добуток', '1/2 + 1/3, 3/4 − 2/3; два-три дроби', { t: 'frac', den: 'unlike', nmax: 3, cap: 12 }),
  B('c5', 'C', 4, 'frac-chain', 'Три-чотири дроби', 'кратні знаменники', { t: 'frac', den: 'multiple', nmin: 3, nmax: 4, cap: 12 }),
  B('c6a', 'C', 3, 'frac-whole', 'Ціле та дріб', '2 + 1/3, 1 − 1/4', { t: 'frac', den: 'same', dmax: 6, wholeFirst: true, wmax: 5, cap: 12 }),
  B('c6b', 'C', 4, 'frac-mixed', 'Мішані числа', '1 1/2 + 2 1/4; два-три числа', { t: 'frac', den: 'multiple', mixnum: true, nmax: 3, cap: 12 }),

  B('cn1', 'Cn', 4, 'frac-neg', 'Від’ємні дроби: однакові знаменники', '−1/5 + 3/5, 2/7 − 5/7', NEG(I3, ALL_SUB, { t: 'frac', den: 'same', dmax: 10, cap: 12 })),
  B('cn2', 'Cn', 4, 'frac-neg', 'Від’ємні дроби: кратні знаменники', '−1/2 + 1/4; два-три дроби', NEG(I3, ALL_SUB, { t: 'frac', den: 'multiple', nmax: 3, cap: 12 })),
  B('cn3', 'Cn', 4, 'frac-neg', 'Від’ємні дроби: різні знаменники', '−1/2 + 1/3; два-три дроби', NEG(I3, ALL_SUB, { t: 'frac', den: 'unlike', nmax: 3, cap: 12 })),
  B('cn4', 'Cn', 3, 'frac-neg', 'Від’ємні мішані числа', '−1 1/2 + 2 1/4; два-три числа', NEG(I3, ALL_SUB, { t: 'frac', den: 'multiple', mixnum: true, nmax: 3, cap: 12 })),

  B('d1', 'D', 5, 'mix-dec-frac', 'Десяткове та дріб', 'знаменники 2, 4, 5, 10: 0,5 + 1/4; відповідь десятковим', { t: 'mix', dens: [2, 4, 5, 10], ihi: 5, dp: 1, cap: 50 }),
  B('d2', 'D', 4, 'mix-dec-frac', 'Знаменники 8, 20, 25', '0,25 + 3/8 = 0,625', { t: 'mix', dens: [8, 20, 25], ihi: 3, dp: 2, cap: 50 }),
  B('d3', 'D', 4, 'mix-all', 'Ціле, десяткове й дріб', 'три числа різних видів', { t: 'mix', dens: [2, 4, 5, 8, 10, 20, 25], ihi: 9, dp: 2, int: true, nmin: 3, nmax: 3, cap: 50 }),
  B('d4', 'D', 4, 'mix-all', 'Чотири числа різних видів', '2 + 0,5 + 1/4 + 1,25', { t: 'mix', dens: [2, 4, 5, 8, 10, 20, 25], ihi: 9, dp: 2, int: true, nmin: 4, nmax: 4, cap: 50 }),
  B('d5', 'D', 3, 'mix-all', 'П’ять чисел різних видів', 'усе разом', { t: 'mix', dens: [2, 4, 5, 8, 10, 20, 25], ihi: 12, dp: 2, int: true, nmin: 5, nmax: 5, cap: 80 }),

  B('dn1', 'Dn', 5, 'mix-neg', 'Від’ємні різних видів', 'знаменники 2, 4, 5, 10; два-три числа', NEG(I3, ALL_SUB, { t: 'mix', dens: [2, 4, 5, 10], ihi: 5, dp: 1, cap: 30, nmax: 3 })),
  B('dn2', 'Dn', 5, 'mix-neg', 'Від’ємні: усе разом', 'будь-які знаменники до 25; три-п’ять чисел', NEG(I3, ALL_SUB, { t: 'mix', dens: [2, 4, 5, 8, 10, 20, 25], ihi: 9, dp: 2, int: true, cap: 50, nmin: 3, nmax: 5 })),
];

// ---------- множення і ділення ----------
const MDN = (pat, extra) => ({ neg: true, pat, ...extra });
const P3 = ['np', 'pn', 'nn'];

const intCommon = (kinds) => ({ t: 'int', ...kinds });
export const MULBLOCKS = [
  B('m1', 'A', 3, 'table-small', 'Таблиця на 2–5', 'один множник 2–5, другий 2–10', intCommon({ kind: 'tbl25' })),
  B('m2', 'A', 3, 'table-big', 'Таблиця на 6–9', 'один множник 6–9', intCommon({ kind: 'tbl69' })),
  B('m3', 'A', 2, 'table-big', 'Уся таблиця', 'множники 2–10', intCommon({ kind: 'tblall' })),
  B('m4', 'A', 2, 'int-pow10', '× 10 і × 100', 'нулі «дописуємо»', intCommon({ kind: 'pow10', pmax: [1, 2] })),
  B('m5', 'A', 5, 'int-2digit', 'Двоцифрове × цифру', 'множник від 3 росте до 9', intCommon({ kind: 'd2x1', bhi: [3, 9] })),
  B('m6', 'A', 4, 'int-3digit', 'Трицифрове × цифру', '236 × 2, 236 × 8; добуток не більший за 9 999', intCommon({ kind: 'd3x1', bhi: [3, 9] })),
  B('m7', 'A', 3, 'int-round', 'Круглі числа', '30 × 40, 1 500 × 2, 200 × 30', intCommon({ kind: 'round' })),
  B('m8', 'A', 3, 'int-2digit', '× 11, × 12, × круглий десяток', '14 × 11, 23 × 20', intCommon({ kind: 'x1112' })),
  B('m9', 'A', 2, 'int-chain', 'Три множники', 'множники 2–9, добуток до 500', intCommon({ kind: 'chain3', nmin: 3, nmax: 3 })),
  B('m10', 'A', 3, 'int-chain', 'Чотири-п’ять множників', 'множники 2, 3, 5, 10, добуток до 2 000', intCommon({ kind: 'chain45', nmin: 4, nmax: 5 })),

  B('mn1', 'An', 3, 'neg-table', 'Мінус на плюс', 'таблиця: −3 × 4, 5 × (−6); ліфт їде вниз кілька разів', MDN(['np', 'pn'], { t: 'int', kinds: ['tbl25', 'tbl69'] })),
  B('mn2', 'An', 3, 'neg-table', 'Мінус на мінус', '−3 × (−4): «перемотка» назад, ліфт їде вгору', MDN(['nn'], { t: 'int', kinds: ['tblall'] })),
  B('mn3', 'An', 3, 'neg-int', 'Усі знаки: більші числа', '−23 × 3, 15 × (−10), −4 × (−12)', MDN(P3, { t: 'int', kinds: ['pow10', 'd2x1'], pmax: [1, 2], bhi: [3, 9] })),
  B('mn4', 'An', 3, 'neg-chain', 'Три-чотири множники зі знаками', 'парність мінусів визначає знак', MDN(P3, { t: 'int', kind: 'chain3', nmin: 3, nmax: 4 })),

  B('mb1', 'B', 4, 'dec-whole', 'Десяткове × цифру', '1,2 × 3; одна кома — у відповіді та сама кількість знаків', { t: 'dec', kind: 'dxd1' }),
  B('mb2', 'B', 3, 'dec-whole', 'Соті × цифру', '0,25 × 4, 1,75 × 8', { t: 'dec', kind: 'dx2p' }),
  B('mb3', 'B', 3, 'dec-shift', '× 10, 100, 1 000', 'кома «їде» праворуч', { t: 'dec', kind: 'shift' }),
  B('mb4', 'B', 4, 'dec-dec', 'Десяткове × десяткове', '0,3 × 0,4: знаків у відповіді стільки, скільки в обох разом', { t: 'dec', kind: 'dd1' }),
  B('mb5', 'B', 3, 'dec-dec', 'Соті та тисячні', '0,01 × 0,01 = 0,0001; не більше чотирьох знаків', { t: 'dec', kind: 'dd2' }),
  B('mb6', 'B', 3, 'dec-chain', 'Три-чотири множники', 'цілі та десяткові разом', { t: 'dec', kind: 'chain', nmin: 3, nmax: 4 }),

  B('mbn1', 'Bn', 2, 'dec-neg', 'Від’ємні × цифру', '−1,2 × 3', MDN(['np', 'pn'], { t: 'dec', kind: 'dxd1' })),
  B('mbn2', 'Bn', 2, 'dec-neg', 'Від’ємне × від’ємне', '−0,3 × (−0,4)', MDN(['nn'], { t: 'dec', kind: 'dd1' })),
  B('mbn3', 'Bn', 2, 'dec-neg', 'Усі знаки: зсув коми й соті', '−3,5 × 100, 0,25 × (−4)', MDN(P3, { t: 'dec', kinds: ['shift', 'dx2p'] })),
  B('mbn4', 'Bn', 2, 'dec-neg', 'Три-чотири множники зі знаками', 'знак за кількістю мінусів', MDN(P3, { t: 'dec', kind: 'chain', nmin: 3, nmax: 4 })),

  B('mc1', 'C', 4, 'frac-whole', 'Дріб × ціле', '3/4 × 8 = 6; далі відповідь може бути дробом', { t: 'frac', kind: 'fw' }),
  B('mc2', 'C', 4, 'frac-frac', 'Дріб × дріб', 'знаменники до 6: 1/2 × 1/3', { t: 'frac', kind: 'ff', dmax: 6 }),
  B('mc3', 'C', 4, 'frac-frac', 'Дріб × дріб: скорочуємо', 'знаменники до 10, можна скоротити навхрест', { t: 'frac', kind: 'ff', dmax: 10, cancel: true }),
  B('mc4', 'C', 4, 'frac-mixed', 'Мішане число × ціле або дріб', '1 1/2 × 4', { t: 'frac', kind: 'mw' }),
  B('mc5', 'C', 4, 'frac-chain', 'Три-чотири множники', 'дроби й цілі', { t: 'frac', kind: 'chain', nmin: 3, nmax: 4 }),

  B('mcn1', 'Cn', 2, 'frac-neg', 'Від’ємний дріб × ціле', '−3/4 × 8', MDN(['np', 'pn'], { t: 'frac', kind: 'fw' })),
  B('mcn2', 'Cn', 2, 'frac-neg', 'Від’ємний дріб × від’ємний', '−1/2 × (−1/3)', MDN(['nn'], { t: 'frac', kind: 'ff', dmax: 6 })),
  B('mcn3', 'Cn', 2, 'frac-neg', 'Мішані числа зі знаками', '−1 1/2 × 4', MDN(P3, { t: 'frac', kind: 'mw' })),
  B('mcn4', 'Cn', 2, 'frac-neg', 'Три-чотири множники зі знаками', 'знак за кількістю мінусів', MDN(P3, { t: 'frac', kind: 'chain', nmin: 3, nmax: 4 })),

  B('md1', 'D', 5, 'mix-dec-frac', 'Десяткове × дріб', '0,5 × 1/4 = 0,125; відповідь десятковим', { t: 'mix', kind: 'pair' }),
  B('md2', 'D', 5, 'mix-all', 'Три множники різних видів', '4 × 0,5 × 1/4', { t: 'mix', kind: 'chain', nmin: 3, nmax: 3 }),
  B('md3', 'D', 5, 'mix-all', 'Чотири множники різних видів', 'усе разом', { t: 'mix', kind: 'chain4', nmin: 4, nmax: 4 }),
  B('mdn1', 'Dn', 5, 'mix-neg', 'Різні види зі знаками', 'від’ємні десяткові та дроби', MDN(P3, { t: 'mix', kinds: ['pair', 'chain'], nmin: 2, nmax: 3 })),
];

const divInt = (kinds) => ({ t: 'int', ...kinds });
export const DIVBLOCKS = [
  B('v1', 'A', 3, 'table-small', 'Ділення на 2–5', 'дільник 2–5, ділене до 50', divInt({ kind: 'tbl25' })),
  B('v2', 'A', 3, 'table-big', 'Ділення на 6–9', 'дільник 6–9, ділене до 90', divInt({ kind: 'tbl69' })),
  B('v3', 'A', 2, 'table-big', 'Уся таблиця', 'ділене до 100', divInt({ kind: 'tblall' })),
  B('v4', 'A', 2, 'int-pow10', '÷ 10 і ÷ 100', 'нулі «забираємо»', divInt({ kind: 'pow10', pmax: [1, 2] })),
  B('v5', 'A', 5, 'int-2digit', 'Двоцифрове ÷ цифру', '84 ÷ 4 = 21, націло', divInt({ kind: 'd2x1' })),
  B('v6', 'A', 4, 'int-3digit', 'Трицифрове ÷ цифру', '636 ÷ 6 = 106; дільник від 3 росте до 9', divInt({ kind: 'd3x1', bhi: [3, 9] })),
  B('v7', 'A', 3, 'int-round', 'Круглі числа', '2 400 ÷ 6 = 400, 560 ÷ 80 = 7', divInt({ kind: 'round' })),
  B('v8', 'A', 3, 'int-2digit', '÷ 11, ÷ 12, ÷ круглий десяток', '132 ÷ 12 = 11', divInt({ kind: 'x1112' })),
  B('v9', 'A', 2, 'int-chain', 'Три числа', '48 ÷ 2 ÷ 4', divInt({ kind: 'chain3', nmin: 3, nmax: 3 })),
  B('v10', 'A', 3, 'int-chain', 'Чотири-п’ять чисел', 'малі дільники 2 і 3: 96 ÷ 2 ÷ 2 ÷ 3', divInt({ kind: 'chain45', nmin: 4, nmax: 5 })),

  B('vn1', 'An', 3, 'neg-table', 'Мінус на плюс', '−12 ÷ 3; ліфт опустився на 12 поверхів за 3 однакові поїздки', MDN(['np', 'pn'], { t: 'int', kinds: ['tbl25', 'tbl69'] })),
  B('vn2', 'An', 3, 'neg-table', 'Мінус на мінус', '−12 ÷ (−3) = 4: скільки спусків по 3 поміщається в 12 вниз', MDN(['nn'], { t: 'int', kinds: ['tblall'] })),
  B('vn3', 'An', 3, 'neg-int', 'Усі знаки: більші числа', '−840 ÷ 4, 4 500 ÷ (−100)', MDN(P3, { t: 'int', kinds: ['pow10', 'd2x1'], pmax: [1, 2] })),
  B('vn4', 'An', 3, 'neg-chain', 'Три-чотири числа зі знаками', '−48 ÷ 2 ÷ (−4)', MDN(P3, { t: 'int', kind: 'chain3', nmin: 3, nmax: 4 })),

  B('vb1', 'B', 4, 'dec-whole', 'Десяткове ÷ цифру', '4,8 ÷ 2 = 2,4', { t: 'dec', kind: 'dxd1' }),
  B('vb2', 'B', 3, 'dec-whole', 'Соті ÷ цифру', '1,25 ÷ 5 = 0,25', { t: 'dec', kind: 'dx2p' }),
  B('vb3', 'B', 3, 'dec-shift', '÷ 10, 100, 1 000', 'кома «їде» ліворуч', { t: 'dec', kind: 'shift' }),
  B('vb4', 'B', 4, 'dec-result', 'Ціле ÷ ціле = десяткове', '9 ÷ 2 = 4,5; 3 ÷ 4 = 0,75', { t: 'dec', kind: 'idec' }),
  B('vb5', 'B', 3, 'dec-dec', 'Десяткове ÷ десяткове', '0,6 ÷ 0,2 = 3', { t: 'dec', kind: 'dd1' }),
  B('vb6', 'B', 3, 'dec-chain', 'Три-чотири числа', '7,2 ÷ 2 ÷ 3', { t: 'dec', kind: 'chain', nmin: 3, nmax: 4 }),

  B('vbn1', 'Bn', 2, 'dec-neg', 'Від’ємні ÷ цифру', '−4,8 ÷ 2', MDN(['np', 'pn'], { t: 'dec', kind: 'dxd1' })),
  B('vbn2', 'Bn', 2, 'dec-neg', 'Від’ємне ÷ від’ємне', '−0,6 ÷ (−0,2)', MDN(['nn'], { t: 'dec', kind: 'dd1' })),
  B('vbn3', 'Bn', 2, 'dec-neg', 'Усі знаки: зсув коми й соті', '−35 ÷ 100', MDN(P3, { t: 'dec', kinds: ['shift', 'dx2p'] })),
  B('vbn4', 'Bn', 2, 'dec-neg', 'Три-чотири числа зі знаками', 'ланцюжок із від’ємними, знак за кількістю мінусів', MDN(P3, { t: 'dec', kind: 'chain', nmin: 3, nmax: 4 })),

  B('vc1', 'C', 4, 'frac-whole', 'Дріб ÷ ціле', '3/4 ÷ 3 = 1/4', { t: 'frac', kind: 'fw' }),
  B('vc2', 'C', 4, 'whole-frac', 'Ціле ÷ дріб', '3 ÷ 1/2 = 6: скільки половинок у трьох', { t: 'frac', kind: 'wf' }),
  B('vc3', 'C', 4, 'frac-frac', 'Дріб ÷ дріб', '1/2 ÷ 1/4 = 2', { t: 'frac', kind: 'ff' }),
  B('vc4', 'C', 4, 'frac-mixed', 'Мішане число ÷', '1 1/2 ÷ 3', { t: 'frac', kind: 'mixdiv' }),
  B('vc5', 'C', 4, 'frac-chain', 'Три-чотири числа', 'дріб ÷ ціле ÷ ціле, ціле ÷ дріб ÷ ціле', { t: 'frac', kind: 'chain', nmin: 3, nmax: 4 }),

  B('vcn1', 'Cn', 2, 'frac-neg', 'Від’ємний дріб ÷ ціле', '−3/4 ÷ 3', MDN(['np', 'pn'], { t: 'frac', kind: 'fw' })),
  B('vcn2', 'Cn', 2, 'frac-neg', 'Від’ємний дріб ÷ від’ємний', '−1/2 ÷ (−1/4)', MDN(['nn'], { t: 'frac', kind: 'ff' })),
  B('vcn3', 'Cn', 2, 'frac-neg', 'Мішані числа зі знаками', '−1 1/2 ÷ 3', MDN(P3, { t: 'frac', kind: 'mixdiv' })),
  B('vcn4', 'Cn', 2, 'frac-neg', 'Три-чотири числа зі знаками', 'ланцюжок дробів зі знаками', MDN(P3, { t: 'frac', kind: 'chain', nmin: 3, nmax: 4 })),

  B('vd1', 'D', 5, 'mix-dec-frac', 'Десяткове й дріб', '0,5 ÷ 1/4 = 2; 3/4 ÷ 0,25 = 3', { t: 'mix', kind: 'pair' }),
  B('vd2', 'D', 5, 'mix-all', 'Три числа різних видів', '3 ÷ 0,5 ÷ 1/2', { t: 'mix', kind: 'chain', nmin: 3, nmax: 3 }),
  B('vd3', 'D', 5, 'mix-all', 'Чотири числа різних видів', 'усе разом', { t: 'mix', kind: 'chain4', nmin: 4, nmax: 4 }),
  B('vdn1', 'Dn', 5, 'mix-neg', 'Різні види зі знаками', 'від’ємні десяткові та дроби, два-три числа', MDN(P3, { t: 'mix', kinds: ['pair', 'chain'], nmin: 2, nmax: 3 })),
];

// ---------- вирази (Усний рахунок, група E) ----------
export const EBLOCKS = [
  B('e1', 'E', 3, 'expr-addsub', '+ і − в одному прикладі', 'три-чотири числа, результат ніколи не нижче нуля', { forms: ['n + n - n', 'n - n + n', 'n + n - n + n'], alo: 2, ahi: [30, 80], flo: 2, fhi: [30, 80], cap: 200 }),
  B('e2', 'E', 4, 'expr-order', 'Порядок дій: множення раніше за + і −', '2 + 3 × 4; множник росте від 4 до 9', { forms: ['n + n × n', 'n - n × n', 'n × n + n', 'n × n - n'], alo: 2, ahi: [10, 50], flo: 2, fhi: [4, 9], cap: 200 }),
  B('e3', 'E', 4, 'expr-order', 'Порядок дій: ділення раніше за + і −', '20 − 12 ÷ 3; ділення націло', { forms: ['n + n ÷ n', 'n - n ÷ n', 'n ÷ n + n', 'n × n ÷ n', 'n + n × n ÷ n'], alo: 2, ahi: [12, 50], flo: 2, fhi: [4, 9], cap: 200 }),
  B('e4', 'E', 5, 'expr-brackets', 'Дужки змінюють порядок: множення', '(2 + 3) × 4 замість 2 + 3 × 4; без дужок вийшло б інше число', { forms: ['( n + n ) × n', '( n - n ) × n', 'n × ( n + n )', 'n × ( n - n )', '( n + n ) × n - n'], alo: 2, ahi: [10, 30], flo: 2, fhi: [4, 9], cap: 300 }),
  B('e5', 'E', 5, 'expr-brackets-div', 'Дужки й ділення: діли на суму, ділиш суму', '(8 + 4) ÷ 3; 24 ÷ (2 + 4); 36 ÷ (9 − 5); дужки обов’язково міняють відповідь', { forms: ['( n + n ) ÷ n', 'n ÷ ( n + n )', 'n ÷ ( n - n )', '( n - n ) ÷ n', 'n × n ÷ ( n + n )', '( n + n ) ÷ n + n'], alo: 2, ahi: [10, 30], flo: 2, fhi: [4, 9], dhi: [60, 120], cap: 300 }),
  B('e6', 'E', 5, 'expr-four', 'Чотири числа з дужками', '(2 + 3) × (6 − 4), 2 × (3 + 4) − 5', { forms: ['( n + n ) × ( n - n )', '( n + n ) × n - n', 'n × ( n + n ) - n', '( n + n ) ÷ n + n × n', '( n - n ) × n + n', 'n × n + ( n - n ) × n'], alo: 2, ahi: [10, 30], flo: 2, fhi: [4, 9], dhi: [60, 120], cap: 400 }),
  B('e7', 'E', 5, 'expr-nested', 'Дужки в дужках', 'рахуй від внутрішніх: ((2 + 3) × 4 − 5) ÷ 5', { forms: ['( ( n + n ) × n - n ) ÷ n', 'n × ( n - ( n + n ) )', '( ( n + n ) ÷ n + n ) × n', '( n + ( n - n ) × n ) ÷ n'], alo: 2, ahi: [12, 40], flo: 2, fhi: [4, 9], dhi: [60, 120], cap: 400, maxScore: 18 }),
  B('e8', 'E', 4, 'expr-types', 'Дужки з десятковими й дробами', '(0,5 + 1,5) × 4; (1/2 + 1/4) × 2', { forms: ['( n + n ) × n', '( n - n ) ÷ n', 'n × ( n + n )', '( n + n ) ÷ n'], sub: 'altdf', cap: 50 }),
  B('e9', 'E', 5, 'expr-neg', 'Дужки з від’ємними числами', '(−2 + 5) × 3; 6 ÷ (−2 + 5)', { forms: ['( n + n ) × n', '( n - n ) ÷ n', 'n × ( n + n )', 'n ÷ ( n + n )', '( n - n ) × ( n + n )'], alo: 2, ahi: [10, 20], flo: 2, fhi: [3, 9], dhi: [40, 90], cap: 200, neg: true }),
];

// ---------- вступи (uk / en / pl) ----------
const I = (uk, en, pl) => ({ uk, en, pl });
export const INTROS = {
  add: {
    a1: I('Збирай усе докупи! Скільки буде, якщо до двох додати ще три?', 'Put it all together! How many is it if you add three more to two?', 'Zbierz wszystko razem! Ile będzie, gdy do dwóch dodasz jeszcze trzy?'),
    a3: I('Коли одиниць стає більше за дев’ять, вони збираються в новий десяток.', 'When there are more than nine ones, they make a new ten.', 'Gdy jedności jest więcej niż dziewięć, tworzą nową dziesiątkę.'),
    a4: I('Числа стали більшими: десятки додаємо до десятків.', 'The numbers are bigger now: we add tens to tens.', 'Liczby są już większe: dziesiątki dodajemy do dziesiątek.'),
    a8: I('Тепер сотні! Додавай сотні до сотень, а десятки до десятків.', 'Now hundreds! Add hundreds to hundreds and tens to tens.', 'Teraz setki! Dodawaj setki do setek, a dziesiątki do dziesiątek.'),
    a11: I('Тисячі! Дивись на розряди: тисячі, сотні, десятки, одиниці.', 'Thousands! Look at the places: thousands, hundreds, tens, ones.', 'Tysiące! Patrz na rzędy: tysiące, setki, dziesiątki, jedności.'),
    a14: I('Дуже великі числа, але правило те саме: розряд до розряду.', 'Very big numbers, but the rule is the same: place to place.', 'Bardzo duże liczby, ale zasada ta sama: rząd do rzędu.'),
    n1: I('Є числа менші за нуль! Уяви ліфт: нуль — це перший поверх, а мінус один — підвал.', 'There are numbers below zero! Picture an elevator: zero is the ground floor and minus one is the basement.', 'Są liczby mniejsze od zera! Wyobraź sobie windę: zero to parter, a minus jeden to piwnica.'),
    n2: I('Іноді ліфт їде через нуль: був угорі, а опинився під землею.', 'Sometimes the elevator rides through zero: it starts above ground and ends below.', 'Czasem winda jedzie przez zero: startuje nad ziemią, a kończy pod ziemią.'),
    n3: I('Додати від’ємне число — це поїхати вниз. Два спуски поспіль — ще глибше.', 'Adding a negative number means going down. Two rides down take you deeper.', 'Dodać liczbę ujemną to zjechać w dół. Dwa zjazdy z rzędu to jeszcze głębiej.'),
    n4: I('Поверхи тепер рахуємо десятками, а ліфт стає вищим.', 'We count floors in tens now, and the elevator gets taller.', 'Piętra liczymy teraz dziesiątkami, a winda robi się wyższa.'),
    n10: I('Ліфт замінила гора і глибина океану: рахуємо висоту над морем і під водою.', 'The elevator is now a mountain and an ocean deep: we count height above the sea and below the water.', 'Windę zastąpiła góra i głębia oceanu: liczymy wysokość nad morzem i pod wodą.'),
    b1: I('Числа з комою: десята частина — це один із десяти рівних шматочків цілого.', 'Numbers with a decimal point: a tenth is one of ten equal pieces of a whole.', 'Liczby z przecinkiem: jedna dziesiąta to jeden z dziesięciu równych kawałków całości.'),
    b4: I('Соті — це ще менші шматочки. Став коми одну під одною.', 'Hundredths are even smaller pieces. Line the decimal points up one under another.', 'Setne to jeszcze mniejsze kawałki. Ustaw przecinki jeden pod drugim.'),
    b8: I('Чотири знаки після коми: тисячні й десятитисячні. Рахуй розряд за розрядом.', 'Four digits after the point: thousandths and ten-thousandths. Count place by place.', 'Cztery cyfry po przecinku: tysięczne i dziesięciotysięczne. Licz rząd po rzędzie.'),
    bn1: I('Шкала ліфта тепер із десятими: між поверхами є ще дрібніші поділки.', 'The elevator scale now has tenths: there are even finer marks between the floors.', 'Skala windy ma teraz dziesiąte: między piętrami są jeszcze drobniejsze kreski.'),
    c1: I('Дріб показує частинки цілого. Коли внизу однакове число, додаємо лише верхні.', 'A fraction shows pieces of a whole. When the bottom numbers match, we add only the top ones.', 'Ułamek pokazuje części całości. Gdy dolne liczby są takie same, dodajemy tylko górne.'),
    c3: I('Шматочки різного розміру? Поріж їх так, щоб вони стали однакові.', 'Pieces of different sizes? Cut them so they become equal.', 'Kawałki różnej wielkości? Pokrój je tak, żeby stały się równe.'),
    c6a: I('Ціле число й дріб разом — це мішане число: цілі та ще шматочок.', 'A whole number and a fraction together make a mixed number: wholes and a piece.', 'Liczba całkowita i ułamek razem to liczba mieszana: całości i kawałek.'),
    cn1: I('Дроби теж бувають від’ємними: це шматочки поверху під нулем.', 'Fractions can be negative too: they are pieces of a floor below zero.', 'Ułamki też bywają ujemne: to kawałki piętra pod zerem.'),
    d1: I('Тепер числа в різному вигляді разом: з комою і дроби. Подумай, як записати їх однаково.', 'Now numbers in different forms together: decimals and fractions. Think how to write them the same way.', 'Teraz liczby w różnej postaci razem: z przecinkiem i ułamki. Pomyśl, jak zapisać je tak samo.'),
    dn1: I('Від’ємні числа в різному вигляді — ліфт знає їх усі.', 'Negative numbers in different forms: the elevator knows them all.', 'Liczby ujemne w różnej postaci: winda zna je wszystkie.'),
  },
  sub: {
    a1: I('Забираємо потрошку! Було п’ять, забрали два: скільки лишилося?', 'Take away a little at a time! There were five, two were taken: how many are left?', 'Zabieramy po trochu! Było pięć, zabrano dwa: ile zostało?'),
    a3: I('Коли одиниць не вистачає, беремо один десяток і розмінюємо його на десять одиниць.', 'When there are not enough ones, take a ten and swap it for ten ones.', 'Gdy brakuje jedności, bierzemy dziesiątkę i wymieniamy ją na dziesięć jedności.'),
    a4: I('Числа стали більшими: десятки віднімаємо від десятків.', 'The numbers are bigger now: we subtract tens from tens.', 'Liczby są już większe: dziesiątki odejmujemy od dziesiątek.'),
    a8: I('Тепер сотні! Віднімай сотні від сотень, а десятки від десятків.', 'Now hundreds! Subtract hundreds from hundreds and tens from tens.', 'Teraz setki! Odejmuj setki od setek, a dziesiątki od dziesiątek.'),
    a11: I('Тисячі! Дивись на розряди: тисячі, сотні, десятки, одиниці.', 'Thousands! Look at the places: thousands, hundreds, tens, ones.', 'Tysiące! Patrz na rzędy: tysiące, setki, dziesiątki, jedności.'),
    a14: I('Дуже великі числа, але правило те саме: розряд від розряду.', 'Very big numbers, but the rule is the same: place from place.', 'Bardzo duże liczby, ale zasada ta sama: rząd od rzędu.'),
    n1: I('Якщо забрати більше, ніж було, вийде число менше за нуль. Уяви ліфт: нуль — перший поверх, мінус один — підвал.', 'If you take away more than you had, the answer is below zero. Picture an elevator: zero is the ground floor and minus one is the basement.', 'Jeśli odejmiesz więcej, niż było, wynik będzie mniejszy od zera. Wyobraź sobie windę: zero to parter, a minus jeden to piwnica.'),
    n2: I('Віднімання — це їзда вниз. Були під землею — і їдемо ще глибше.', 'Subtracting is riding down. If you are underground, you go even deeper.', 'Odejmowanie to jazda w dół. Jesteś pod ziemią, więc zjeżdżasz jeszcze głębiej.'),
    n3: I('Віднімаємо від’ємне — ліфт їде у протилежний бік: «забрати спуск» — це піднятися.', 'Subtracting a negative flips the ride: taking away a trip down means going up.', 'Odejmowanie liczby ujemnej odwraca jazdę: zabrać zjazd w dół to pojechać w górę.'),
    n4: I('Поверхи тепер рахуємо десятками, а ліфт стає вищим.', 'We count floors in tens now, and the elevator gets taller.', 'Piętra liczymy teraz dziesiątkami, a winda robi się wyższa.'),
    n10: I('Ліфт замінила гора і глибина океану: рахуємо висоту над морем і під водою.', 'The elevator is now a mountain and an ocean deep: we count height above the sea and below the water.', 'Windę zastąpiła góra i głębia oceanu: liczymy wysokość nad morzem i pod wodą.'),
    b1: I('Віднімаємо числа з комою: десяті від десятих.', 'Subtracting decimals: tenths from tenths.', 'Odejmujemy liczby z przecinkiem: dziesiąte od dziesiątych.'),
    b4: I('Соті — ще менші шматочки. Став коми одну під одною.', 'Hundredths are even smaller pieces. Line the decimal points up one under another.', 'Setne to jeszcze mniejsze kawałki. Ustaw przecinki jeden pod drugim.'),
    b8: I('Чотири знаки після коми: рахуй розряд за розрядом.', 'Four digits after the point: count place by place.', 'Cztery cyfry po przecinku: licz rząd po rzędzie.'),
    c1: I('Коли внизу однакове число, віднімаємо лише верхні.', 'When the bottom numbers match, we subtract only the top ones.', 'Gdy dolne liczby są takie same, odejmujemy tylko górne.'),
    c3: I('Шматочки різного розміру? Поріж їх так, щоб вони стали однакові.', 'Pieces of different sizes? Cut them so they become equal.', 'Kawałki różnej wielkości? Pokrój je tak, żeby stały się równe.'),
    c6a: I('Від цілого можна відняти дріб: одну піцу розріж на шматочки.', 'You can take a fraction from a whole: cut one pizza into pieces.', 'Od całości można odjąć ułamek: pokrój jedną pizzę na kawałki.'),
    d1: I('Тепер числа в різному вигляді разом: з комою і дроби. Подумай, як записати їх однаково.', 'Now numbers in different forms together: decimals and fractions. Think how to write them the same way.', 'Teraz liczby w różnej postaci razem: z przecinkiem i ułamki. Pomyśl, jak zapisać je tak samo.'),
  },
  mul: {
    m1: I('Однакові купки: 3 × 4 — це три купки по чотири.', 'Equal groups: 3 × 4 means three groups of four.', 'Równe grupki: 3 × 4 to trzy grupki po cztery.'),
    m4: I('Множити на 10 — це дописати нуль: кожна одиниця стає десяткою.', 'Multiplying by 10 adds a zero: every one becomes a ten.', 'Mnożenie przez 10 to dopisanie zera: każda jedność staje się dziesiątką.'),
    m5: I('Розбий число на десятки й одиниці, помнож кожну частину і додай.', 'Split the number into tens and ones, multiply each part and add.', 'Rozbij liczbę na dziesiątki i jedności, pomnóż każdą część i dodaj.'),
    m7: I('Нулі підуть слідом: 30 × 4 — це 3 × 4 і ще нуль.', 'The zeros follow along: 30 × 4 is 3 × 4 and one more zero.', 'Zera idą za liczbą: 30 × 4 to 3 × 4 i jeszcze zero.'),
    mn1: I('Мінус на плюс: чотири спуски ліфта по три поверхи — це дванадцять поверхів униз.', 'Minus times plus: four rides of three floors down make twelve floors down.', 'Minus razy plus: cztery zjazdy po trzy piętra to dwanaście pięter w dół.'),
    mn2: I('Мінус на мінус: перемотай запис назад — ліфт, що їхав униз, їде вгору.', 'Minus times minus: rewind the recording — a lift that went down now goes up.', 'Minus razy minus: przewiń nagranie — winda, która jechała w dół, jedzie w górę.'),
    mb1: I('Десяткове число множимо як ціле, а кому ставимо так, щоб знаків після неї було стільки ж.', 'Multiply a decimal like a whole number, then put the point so it has the same digits after it.', 'Liczbę z przecinkiem mnożymy jak całkowitą, a przecinek stawiamy tak, by cyfr po nim było tyle samo.'),
    mb4: I('Десяткове на десяткове: знаків після коми у відповіді стільки, скільки в обох разом.', 'Decimal times decimal: the answer has as many digits after the point as both together.', 'Liczba z przecinkiem razy liczba z przecinkiem: w wyniku jest tyle cyfr po przecinku, ile w obu razem.'),
    mc1: I('Дріб на ціле: бери частинку стільки разів, скільки сказано.', 'Fraction times whole: take the piece as many times as it says.', 'Ułamek razy całość: weź kawałek tyle razy, ile mówi liczba.'),
    mc2: I('Дріб від дробу: верхні числа множимо на верхні, нижні на нижні.', 'A fraction of a fraction: top times top, bottom times bottom.', 'Ułamek z ułamka: górne razy górne, dolne razy dolne.'),
  },
  div: {
    v1: I('Ділимо порівну: дванадцять печив на три тарілки.', 'Sharing equally: twelve cookies on three plates.', 'Dzielimy po równo: dwanaście ciastek na trzy talerze.'),
    v4: I('Ділити на 10 — забрати нуль: кожна десятка стає одиницею.', 'Dividing by 10 takes away a zero: every ten becomes a one.', 'Dzielenie przez 10 to zabranie zera: każda dziesiątka staje się jedynką.'),
    v5: I('Розбий число на зручні частини й поділи кожну.', 'Split the number into easy parts and divide each one.', 'Rozbij liczbę na wygodne części i podziel każdą.'),
    v7: I('Нулі можна скоротити: 2 400 ÷ 6 — це 24 ÷ 6 і ще два нулі.', 'Zeros can be cut: 2,400 ÷ 6 is 24 ÷ 6 and two more zeros.', 'Zera można skrócić: 2 400 ÷ 6 to 24 ÷ 6 i jeszcze dwa zera.'),
    vn1: I('Мінус на плюс: дванадцять поверхів униз за три однакові поїздки — це по чотири вниз.', 'Minus divided by plus: twelve floors down in three equal rides is four down each.', 'Minus podzielić przez plus: dwanaście pięter w dół w trzech równych zjazdach to po cztery w dół.'),
    vn2: I('Мінус на мінус: скільки спусків по три поверхи вміщується в дванадцять поверхів униз? Чотири.', 'Minus by minus: how many rides of three floors fit into twelve floors down? Four.', 'Minus przez minus: ile zjazdów po trzy piętra mieści się w dwunastu piętrach w dół? Cztery.'),
    vb1: I('Десяткове число ділимо як ціле, а кому ставимо над комою ділимого.', 'Divide a decimal like a whole number and keep the point right above the point.', 'Liczbę z przecinkiem dzielimy jak całkowitą, a przecinek zostaje nad przecinkiem.'),
    vb4: I('Ціле на ціле не завжди ціле: дев’ять порівну на двох — це чотири з половиною.', 'Whole divided by whole is not always whole: nine shared by two is four and a half.', 'Całość przez całość nie zawsze jest całością: dziewięć podzielone na dwoje to cztery i pół.'),
    vc1: I('Дріб на ціле: ділимо шматочок ще на кілька менших.', 'Fraction divided by whole: cut the piece into more smaller pieces.', 'Ułamek podzielony przez całość: kroimy kawałek na mniejsze.'),
    vc2: I('Скільки разів частинка вміститься в цілому? У трьох цілих — шість половинок.', 'How many times does a piece fit into a whole? Three wholes hold six halves.', 'Ile razy kawałek mieści się w całości? W trzech całościach jest sześć połówek.'),
  },
  mixed: {
    a1: I('Тепер усі чотири дії вперемішку: дивись на знак і не поспішай.', 'Now all four operations are mixed together: look at the sign and take your time.', 'Teraz wszystkie cztery działania razem: patrz na znak i nie śpiesz się.'),
    n1: I('Від’ємні числа їздять у ліфті з усіма діями: вгору, вниз, групами й порівну.', 'Negative numbers ride the elevator with every operation: up, down, in groups and shared equally.', 'Liczby ujemne jeżdżą windą ze wszystkimi działaniami: w górę, w dół, grupami i po równo.'),
    b1: I('Числа з комою в усіх чотирьох діях. Дивись, де стоїть кома.', 'Decimals in all four operations. Watch where the point goes.', 'Liczby z przecinkiem we wszystkich czterech działaniach. Patrz, gdzie stoi przecinek.'),
    c1: I('Дроби в усіх чотирьох діях: додати, відняти, помножити й поділити.', 'Fractions in all four operations: add, subtract, multiply and divide.', 'Ułamki we wszystkich czterech działaniach: dodawanie, odejmowanie, mnożenie i dzielenie.'),
    d1: I('Числа різного вигляду в усіх діях: з комою, дроби й цілі.', 'Numbers of different forms in every operation: decimals, fractions and wholes.', 'Liczby w różnej postaci we wszystkich działaniach: z przecinkiem, ułamki i całkowite.'),
    e1: I('Тепер у одному прикладі кілька дій.', 'Now one problem has several operations.', 'Teraz w jednym przykładzie jest kilka działań.'),
    e2: I('Спершу множимо й ділимо, потім додаємо й віднімаємо: 2 + 3 × 4 = 14.', 'First multiply and divide, then add and subtract: 2 + 3 × 4 = 14.', 'Najpierw mnożymy i dzielimy, potem dodajemy i odejmujemy: 2 + 3 × 4 = 14.'),
    e4: I('Дужки йдуть першими: (2 + 3) × 4 = 20.', 'Brackets come first: (2 + 3) × 4 = 20.', 'Nawiasy są pierwsze: (2 + 3) × 4 = 20.'),
    e5: I('Ділити можна й на суму в дужках: спершу порахуй дужки, потім ділення.', 'You can divide by a sum in brackets too: work out the brackets first, then divide.', 'Można też dzielić przez sumę w nawiasie: najpierw policz nawias, potem dziel.'),
    e7: I('Дужки в дужках: рахуй від найвнутрішніх до зовнішніх.', 'Brackets inside brackets: work from the innermost to the outermost.', 'Nawiasy w nawiasach: licz od najbardziej wewnętrznych do zewnętrznych.'),
    e8: I('Дужки бувають і з числами з комою та дробами.', 'Brackets work with decimals and fractions too.', 'Nawiasy są też przy liczbach z przecinkiem i ułamkach.'),
    e9: I('І від’ємні числа бувають у дужках: рахуй дужки, потім решту.', 'Negative numbers can be inside brackets too: work out the brackets, then the rest.', 'Liczby ujemne też bywają w nawiasach: policz nawias, potem resztę.'),
  },
};
