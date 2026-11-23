// node write.mjs  →  пише п’ять файлів планів у папку арифметика/
import fs from 'node:fs';
import path from 'node:path';
import * as L from './lib.mjs';
import { buildSimple, buildMixed, MIXED_GROUPS, OUT, capFor, CAP } from './build.mjs';
import { GROUPS, ORDER, INTROS } from './blocks.mjs';

const I = (uk, en, pl) => ({ uk, en, pl });
const CARDS = {
  add: {
    file: 'додавання.md', icon: '➕', name: 'Додавання', id: 'add', age: '4–10', stars: '1–3', old: 40,
    label: I('Додавання', 'Addition', 'Dodawanie'),
    blurb: I('Збирай усе докупи: цілі числа до мільйона, числа з комою, дроби, а ще числа нижче нуля — на ліфті', 'Put it all together: whole numbers up to a million, decimals, fractions, and even numbers below zero — on an elevator', 'Zbieraj wszystko razem: liczby całkowite do miliona, liczby z przecinkiem, ułamki, a nawet liczby poniżej zera — w windzie'),
    op: '+', verb: 'додаємо',
  },
  sub: {
    file: 'віднімання.md', icon: '➖', name: 'Віднімання', id: 'sub', age: '4–10', stars: '1–3', old: 40,
    label: I('Віднімання', 'Subtraction', 'Odejmowanie'),
    blurb: I('Забирай потрошку: від малих чисел до мільйона, числа з комою, дроби й числа нижче нуля — на ліфті', 'Take away bit by bit: from small numbers to a million, decimals, fractions and numbers below zero — on an elevator', 'Odejmuj po trochu: od małych liczb do miliona, liczby z przecinkiem, ułamki i liczby poniżej zera — w windzie'),
    op: '−', verb: 'віднімаємо',
  },
  mul: {
    file: 'множення.md', icon: '✖️', name: 'Множення', id: 'mul', age: '6–10', stars: '2–3', old: 30,
    label: I('Множення', 'Multiplication', 'Mnożenie'),
    blurb: I('Однакові купки: від таблиці множення до чисел з комою, дробів і від’ємних чисел', 'Equal groups: from the times table to decimals, fractions and negative numbers', 'Równe grupki: od tabliczki mnożenia do liczb z przecinkiem, ułamków i liczb ujemnych'),
    op: '×', verb: 'множимо',
  },
  div: {
    file: 'ділення.md', icon: '➗', name: 'Ділення', id: 'div', age: '6–10', stars: '2–3', old: 25,
    label: I('Ділення', 'Division', 'Dzielenie'),
    blurb: I('Ділимо порівну: від таблиці до чисел з комою, дробів і від’ємних чисел', 'Sharing equally: from the times table to decimals, fractions and negative numbers', 'Dzielimy po równo: od tabliczki do liczb z przecinkiem, ułamków i liczb ujemnych'),
    op: '÷', verb: 'ділимо',
  },
  mixed: {
    file: 'усний_рахунок.md', icon: '🧮', name: 'Усний Рахунок', id: 'mixed', age: '4–10', stars: '1–3', old: 60,
    label: I('Усний Рахунок', 'Mental Math', 'Liczenie w pamięci'),
    blurb: I('Усе разом: додавання, віднімання, множення й ділення вперемішку, а далі приклади з дужками', 'Everything together: adding, subtracting, multiplying and dividing mixed up, then problems with brackets', 'Wszystko razem: dodawanie, odejmowanie, mnożenie i dzielenie na przemian, a potem przykłady z nawiasami'),
  },
};

const ex = (t) => `${t.text} = ${t.ans}`;
const compo = (arr) => {
  const m = new Map();
  arr.forEach((n) => m.set(n, (m.get(n) ?? 0) + 1));
  return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([n, c]) => `${n}:${c}`).join(', ');
};
const rangeOf = (levels) => (levels.length === 1 ? `${levels[0]}` : `${levels[0]}–${levels[levels.length - 1]}`);
const NEWS = (lv) => lv.news.map(ex).join('; ');
const f1 = (x) => x.toFixed(1).replace('.', ',');
const SCORES = (lv) => lv.news.map((t) => f1(t.score)).join(' · ');
const stat = (items) => {
  const a = items.flatMap((x) => x.news.map((t) => t.score));
  return `${f1(Math.min(...a))}–${f1(Math.max(...a))} (середня ${f1(a.reduce((s, v) => s + v, 0) / a.length)})`;
};

function passport(c, steps, extra = '') {
  return `- місце: rewrite (замінити вміст наявної гри \`math:${c.id}\`; \`id\`, \`gameId\` і \`publishDate\` лишаються)
- галактика: math
- гра: ${c.id}
- gameId: math_${c.id}, вік: ${c.age}, зірочки: ${c.stars}
- progression: path, рівнів (steps): ${steps} (було ${c.old}), tasksPerLevel: 10 (5 нових + 5 бічних на повторення), вікно повторення: 5
- механіка: UI_GRID_CHOICE (9 варіантів, 3×3), без змін, hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: ні (усе малюється кодом: стовпчики, ліфт, смужки)
- підказки: драбина з 3 візуальних сходинок + коротка фраза; сходинки за видом чисел — у \`дошка_і_підказки.md\`, ліфт для від’ємних — у \`від_ємні_числа_ліфт.md\`
- факти: ні${extra}
`;
}

function cardTable(c) {
  const first = Object.values(INTROS[c.id])[0];
  return `| | uk | en | pl |
| --- | --- | --- | --- |
| label | ${c.label.uk} | ${c.label.en} | ${c.label.pl} |
| blurb | ${c.blurb.uk} | ${c.blurb.en} | ${c.blurb.pl} |
| intro | ${first.uk} | ${first.en} | ${first.pl} |
`;
}

const LEVEL_RULE = `## Як складається рівень

Рівень гри — це **10 завдань: 5 нових + 5 на повторення**.

- **5 нових** — унікальні, їх немає в жодному іншому рівні гри (\`key\` не повторюється в усій грі).
- **5 бічних** — повторення вивченого з попередніх п’яти рівнів (\`step − 5 … step − 1\`). Бічне завдання — **не те саме**,
  що було в тому рівні: той самий вид (кількість чисел, розряд, переходи, знаки), але **інші числа**. У пакі кожне
  нове завдання має бічного «близнюка» (\`role: "side"\`) з тим самим \`category\`. Бічне ніколи не збігається ні з одним новим (\`key\` інший).
- На початку нової групи (десяткові, дроби…) повторення природно беруться з кінця попередньої групи.
- Рівень 1 нічого не повторює, тому грає свої 5 нових і 5 бічних.
- Складність залежить лише від номера рівня і складається з двох речей: **скільки чисел** у прикладі (2 → 3 → 4 → 5) і **наскільки важкі самі числа**.
  Друге рахується в балах (\`складність_чисел.md\`): \`2 500 ÷ 100\` — це 0,8 бала, а \`2 586 ÷ 2\` — 4,2, хоча цифр однаково. Усередині блоку бали нових завдань ростуть від рівня до рівня,
  а в межах одного рівня п’ять завдань розставлені від легшого до важчого. Бічне завдання має той самий вид і близький бал, що й його нове.

Приклади в таблицях нижче — **справжні**, їх порахував скрипт (\`build/\`), відповіді перевірені другим, незалежним обчисленням.
Остаточні числа пакета будуть згенеровані тим самим скриптом, із тим самим рецептом рівня.
`;

const TESTS = `## Що перевірити тестом

- кожне завдання: відповідь, порахована з \`terms\`/\`ops\`, дорівнює \`answer\` (точними дробами, не float);
- \`key\` унікальний у всій грі; бічне завдання не збігається з жодним новим;
- у додатних групах жодна відповідь і жоден проміжний крок не від’ємні;
- у десяткових не більше 4 знаків після коми — і в умові, і у відповіді;
- рівно одна правильна картка серед 9; усі хибні відповіді різні й не дорівнюють правильній;
- хибні варіанти не залежать від знань з майбутніх рівнів (немає від’ємних у додатних групах, немає дробів у цілих);
- сходинки підказок різні, лише остання світить відповідь;
- рівень збирається з рівно 5 нових і 5 бічних, бічні — лише з \`role: side\` рівнів \`step − 5 … step − 1\`.
`;

function introsTable(c, rows) {
  const lines = rows.map(([lv, i]) => `| ${lv} | ${i.uk} | ${i.en} | ${i.pl} |`);
  return `## Вступи (\`introFor(step)\`)

Показуються, коли шлях доходить до нового виду завдань.

| Рівень | uk | en | pl |
| --- | --- | --- | --- |
${lines.join('\n')}
`;
}

function jsonExample(game, lv, t, role, id) {
  const terms = t.terms ?? null;
  return JSON.stringify({
    id, key: `${game}:${t.text.replace(/[\s\u00a0]/g, '')}`, level: lv.Lv.n, role, category: lv.Lv.block.cat,
    expr: t.text, answer: t.ans, shape: { numbers: t.n, kind: t.kind ?? null, signs: t.pat ?? null },
  }, null, 2);
}

function writeSimple(game, res) {
  const c = CARDS[game];
  const levels = res.length;
  const byGroup = ORDER.map((g) => ({ g, items: res.filter((x) => x.Lv.g === g) }));
  let md = `# ${c.icon} ${c.name} — паспорт і план рівнів

> Перший крок \`game-task-pack\` (§8): паспорт і план рівнів. Завдань ще не згенеровано. Таблиці й приклади нижче
> порахував скрипт, тож вони точні. Інші файли папки: \`README.md\` (загальне), \`дошка_і_підказки.md\`, \`від_ємні_числа_ліфт.md\`.

${passport(c, levels)}
## Картка гри (\`config\` / \`cards\`)

${cardTable(c)}
## Математика

| Група | Рівні | Рівнів | Нових (×5) | Бічних (×5) | Складність нових, бали |
| --- | --- | --- | --- | --- | --- |
${byGroup.map(({ g, items }) => `| ${GROUPS[g]} | ${items[0].Lv.n}–${items.at(-1).Lv.n} | ${items.length} | ${items.length * 5} | ${items.length * 5} | ${stat(items)} |`).join('\n')}
| **Разом** | 1–${levels} | **${levels}** | **${levels * 5}** | **${levels * 5}** | ${stat(res)} |

У пакі ${levels * 10} завдань (${levels * 5} нових + ${levels * 5} бічних). Підказок у грі ${levels * 30} (по 3 на кожне), але їхній текст не пишеться
окремо для кожного завдання: це шаблони за видом чисел, у які підставляються числа (\`дошка_і_підказки.md\` §3). Тож письмового тексту
потрібно лише на шаблони та вступи, а не ${levels * 30 * 3} рядків.

${LEVEL_RULE}
## План рівнів

Колонка **Склад** — скільки чисел у прикладі: \`2:3, 3:2\` означає «3 завдання з двох чисел і 2 з трьох».

`;
  const blockSeen = new Set();
  for (const { g, items } of byGroup) {
    md += `### ${GROUPS[g]}\n\n`;
    let cur = null;
    for (const x of items) {
      const b = x.Lv.block;
      if (cur !== b.id) {
        cur = b.id;
        const ls = items.filter((y) => y.Lv.block.id === b.id).map((y) => y.Lv.n);
        md += `\n#### ${b.id.toUpperCase()}. ${b.title} (рівні ${rangeOf(ls)})\n\n${b.desc}. Категорія: \`${b.cat}\`.\n\nСкладність блоку: ${stat(items.filter((y) => y.Lv.block.id === b.id))}.\n\n| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |\n| --- | --- | --- | --- | --- |\n`;
        blockSeen.add(b.id);
      }
      md += `| ${x.Lv.n} | ${compo(x.ns)} | ${SCORES(x)} | ${NEWS(x)} | ${ex(x.sides[0])} |\n`;
    }
    md += '\n';
  }

  const introRows = [];
  for (const x of res) {
    if (x.Lv.i === 0 && INTROS[game][x.Lv.block.id]) introRows.push([x.Lv.n, INTROS[game][x.Lv.block.id]]);
  }
  md += introsTable(c, introRows) + '\n';

  const cats = new Map();
  for (const x of res) cats.set(x.Lv.block.cat, (cats.get(x.Lv.block.cat) ?? 0) + 1);
  md += `## Категорії\n\n${[...cats.entries()].map(([k, n]) => `- \`${k}\` — ${n} рівнів`).join('\n')}\n\n`;

  const pickLv = (id) => res.find((x) => x.Lv.block.id === id && x.Lv.i === 0);
  const sampleIds = game === 'add' || game === 'sub' ? ['a6', 'n3', 'c3'] : game === 'mul' ? ['m6', 'mn2', 'mb4'] : ['v6', 'vn2', 'vc2'];
  md += `## Формат завдання

Мова не потрібна: завдання — це числа й знаки; слова («Скільки буде…?», підказки) беруться з граматики мови за шаблоном.
Приклад із пака (справжні числа з таблиць вище):

\`\`\`json
[
${sampleIds.map((id, k) => { const lv = pickLv(id); const idn = `T${String((lv.Lv.n - 1) * 10 + 1).padStart(4, '0')}`; return jsonExample(game, lv, lv.news[0], 'new', idn).split('\n').map((l) => '  ' + l).join('\n'); }).join(',\n')}
]
\`\`\`

- \`expr\` — як приклад бачить дитина; \`answer\` — правильна відповідь у тому ж вигляді (десяткові з комою, дроби \`a/b\`, мішані \`1 1/2\`).
- \`shape\` — рецепт, з якого генерується бічний «близнюк»: скільки чисел, вид, знаки (\`np\`, \`pn\`, \`nn\`, \`nc\`, \`cr\`, \`bn\`, \`pp\`).
- Хибні варіанти (8 штук) будує гра за правилами пасток (\`дошка_і_підказки.md\` §2), у пакі вони не зберігаються.

${TESTS}`;
  fs.writeFileSync(path.join(OUT, c.file), md);
  return { levels, byGroup: byGroup.map(({ g, items }) => [g, items.length]) };
}

function writeMixed(res) {
  const c = CARDS.mixed;
  const levels = res.length;
  const groups = MIXED_GROUPS.map(([g, len]) => ({ g, items: res.filter((x) => x.Lv.g === g) }));
  const SYMS = { add: '+', sub: '−', mul: '×', div: '÷' };
  let md = `# ${c.icon} ${c.name} — паспорт і план рівнів

> Перший крок \`game-task-pack\` (§8): паспорт і план рівнів. Завдань ще не згенеровано. Таблиці й приклади нижче
> порахував скрипт, тож вони точні. Інші файли папки: \`README.md\`, \`дошка_і_підказки.md\`, \`від_ємні_числа_ліфт.md\`.

${passport(c, levels, '\n- відмінність від решти ігор: у кожному рівні йдуть **вперемішку** приклади на додавання, віднімання, множення й ділення')}
## Картка гри (\`config\` / \`cards\`)

${cardTable(c)}
## Математика

| Група | Рівні | Рівнів | Нових (×5) | Бічних (×5) | Складність нових, бали |
| --- | --- | --- | --- | --- | --- |
${groups.map(({ g, items }) => `| ${GROUPS[g]} | ${items[0].Lv.n}–${items.at(-1).Lv.n} | ${items.length} | ${items.length * 5} | ${items.length * 5} | ${stat(items)} |`).join('\n')}
| **Разом** | 1–${levels} | **${levels}** | **${levels * 5}** | **${levels * 5}** | ${stat(res)} |

У пакі ${levels * 10} завдань. Рівні груп A…D мають стільки ж, скільки «Додавання» (50 / 30 / 30 / 20 + від’ємні 30 / 15 / 15 / 10), група E (40 рівнів) — вирази, у тому числі з дужками.

## Ідея гри

Усний рахунок — це **повторення всіх чотирьох дій разом**. Кожен рівень груп A–D містить п’ять нових завдань: **по одному на + − × ÷ і ще одне**
(додаткова дія по колу: + − × ÷ …). Порядок дій у рівні перемішаний, тож однакова дія не стоїть поспіль більше двох разів.

Складність кожної дії бере **правила з її власної гри** («Додавання», «Віднімання», «Множення», «Ділення») на відповідному місці шляху:
для рівня \`j\` групи з \`Lm\` рівнів і дії, що в цій групі має \`Lo\` рівнів, береться її рівень \`⌊j · Lo / Lm⌋\` (від нуля). Наприклад, у групі A
(50 рівнів) множення повторює свої 30 рівнів: рівень 25 усного рахунку = рівень 15 множення. Числа в завданнях **нові**, не з паків інших ігор.

Колонка **Правила рівнів** у таблицях нижче показує саме це: \`+ 17 · − 17 · × 10 · ÷ 10\` означає «додавання за правилами 17-го рівня “Додавання”, множення за правилами 10-го рівня “Множення”» тощо.

${LEVEL_RULE}
## План рівнів

`;
  for (const { g, items } of groups) {
    md += `### ${GROUPS[g]}\n\n`;
    if (g !== 'E') {
      md += `| Рівень | Дії (порядок у рівні) | Правила рівнів: + · − · × · ÷ | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |\n| --- | --- | --- | --- | --- | --- |\n`;
      for (const x of items) {
        const order = x.ops.map((o) => SYMS[o]).join(' ');
        const rules = ['add', 'sub', 'mul', 'div'].map((o) => x.map[o].n).join(' · ');
        md += `| ${x.Lv.n} | ${order} | ${rules} | ${SCORES(x)} | ${NEWS(x)} | ${ex(x.sides[0])} |\n`;
      }
      md += '\n';
    } else {
      let cur = null;
      for (const x of items) {
        const b = x.Lv.R && x.Lv.block;
        if (cur !== b.id) {
          cur = b.id;
          const ls = items.filter((y) => y.Lv.block.id === b.id).map((y) => y.Lv.n);
          md += `\n#### ${b.id.toUpperCase()}. ${b.title} (рівні ${rangeOf(ls)})\n\n${b.desc}. Категорія: \`${b.cat}\`.\n\nСкладність блоку: ${stat(items.filter((y) => y.Lv.block.id === b.id))}.\n\n| Рівень | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |\n| --- | --- | --- | --- |\n`;
        }
        md += `| ${x.Lv.n} | ${SCORES(x)} | ${NEWS(x)} | ${ex(x.sides[0])} |\n`;
      }
      md += '\n';
    }
  }
  const first = (g) => res.find((x) => x.Lv.g === g).Lv.n;
  const rows = [
    [first('A'), INTROS.mixed.a1], [first('An'), INTROS.mixed.n1], [first('B'), INTROS.mixed.b1], [first('C'), INTROS.mixed.c1], [first('D'), INTROS.mixed.d1],
  ];
  for (const x of res) if (x.Lv.g === 'E' && x.Lv.i === 0 && INTROS.mixed[x.Lv.block.id]) rows.push([x.Lv.n, INTROS.mixed[x.Lv.block.id]]);
  md += introsTable(c, rows) + '\n';
  md += `## Категорії

- \`mix-int\`, \`mix-neg-int\`, \`mix-dec\`, \`mix-dec-neg\`, \`mix-frac\`, \`mix-frac-neg\`, \`mix-types\`, \`mix-types-neg\` — групи A…D (до них додається мітка дії: \`op-add\`, \`op-sub\`, \`op-mul\`, \`op-div\`)
- \`expr-addsub\`, \`expr-order\`, \`expr-brackets\`, \`expr-brackets-div\`, \`expr-four\`, \`expr-nested\`, \`expr-types\`, \`expr-neg\` — група E (вирази, у тому числі з дужками)

## Формат завдання

Як у решти ігор, плюс поле \`op\` (\`add\` / \`sub\` / \`mul\` / \`div\`) і \`from\` — рівень гри, за чиїми правилами завдання зроблено; у групі E замість \`op\` поле \`form\` (форма виразу).

\`\`\`json
[
${(() => {
  const a = res.find((x) => x.Lv.g === 'B');
  const e = res.find((x) => x.Lv.g === 'E' && x.Lv.i === 0);
  const t = a.news[0];
  const u = e.news[0];
  const idn = (x) => `T${String((x.Lv.n - 1) * 10 + 1).padStart(4, '0')}`;
  const squash = (s) => s.replace(/[\s\u00a0]/g, '');
  return [
    JSON.stringify({ id: idn(a), key: `mixed:${squash(t.text)}`, level: a.Lv.n, role: 'new', op: t.op, from: `${t.op}:${a.map[t.op].n}`, expr: t.text, answer: t.ans }),
    JSON.stringify({ id: idn(e), key: `mixed:${squash(u.text)}`, level: e.Lv.n, role: 'new', form: u.kind, expr: u.text, answer: u.ans }),
  ].map((l) => '  ' + l).join(',\n');
})()}
]
\`\`\`

Це справжні завдання з таблиць нижче.

У завданнях групи E серед хибних варіантів обов’язкова «пастка порядку» (відповідь, що вийде, якщо рахувати зліва направо), а в завданнях з дужками ще й «пастка дужок» (відповідь без дужок): кожна пара дужок підібрана так, що без неї вийшло б інше число. Перед першим
завданням нового правила показується **урок** (\`lesson\`: порядок дій, дужки) — він лишається без змін.

${TESTS}`;
  fs.writeFileSync(path.join(OUT, c.file), md);
  return { levels, groups: groups.map(({ g, items }) => [g, items.length]) };
}

// ---------- паки для гри: pack/<гра>.json ----------
/** Вступ рівня: від першого рівня блоку; в «Усному рахунку» — від першого рівня групи (A…D) або блоку виразів (E). */
const GROUP_INTRO = { A: 'a1', An: 'n1', B: 'b1', C: 'c1', D: 'd1' };
const firstOfGroup = new Set();
function introOf(game, x) {
  if (game !== 'mixed') return x.Lv.i === 0 ? INTROS[game]?.[x.Lv.block.id] : undefined;
  if (x.Lv.g === 'E') return x.Lv.i === 0 ? INTROS.mixed[x.Lv.block.id] : undefined;
  if (firstOfGroup.has(x.Lv.g)) return undefined;
  firstOfGroup.add(x.Lv.g);
  return INTROS.mixed[GROUP_INTRO[x.Lv.g]];
}
function writePacks(results) {
  fs.mkdirSync(path.join(OUT, 'pack'), { recursive: true });
  for (const [game, res] of Object.entries(results)) {
    const levels = res.map((x) => ({
      level: x.Lv.n,
      group: x.Lv.g,
      block: x.Lv.block.id,
      cat: game === 'mixed' ? (x.Lv.g === 'E' ? x.Lv.block.cat : `mix-${x.Lv.g.endsWith('n') ? 'neg-' : ''}${x.Lv.g}`) : x.Lv.block.cat,
      // вступ показується від першого рівня блоку; далі діє, доки не з’явиться наступний
      ...(() => {
        const intro = introOf(game, x);
        return intro ? { intro } : {};
      })(),
      new: x.news.map((t) => `${t.expr}|${t.answer}`),
      side: x.sides.map((t) => `${t.expr}|${t.answer}`),
      score: x.news.map((t) => t.score),
    }));
    const pack = { format: 'arithmetic-pack v1', game, steps: levels.length, tasksPerLevel: 10, levels };
    fs.writeFileSync(path.join(OUT, 'pack', `${game}.json`), JSON.stringify(pack) + '\n');
  }
}

// ---------- складність_чисел.md ----------
function writeModel() {
  const { T, Q, MINUS } = L;
  const I = (v) => T.int(v);
  const D = (n, p) => T.dec(Q(n, 10 ** p), p);
  const F = (n, d) => T.frac(Q(n, d));
  const rows = (op, list) => list.map(([label, terms, ops, note]) => {
    const text = L.exprOf(terms, ops);
    const ans = L.fmtAns(L.evalTerms(terms, ops), terms.some((t) => t.kind === 'dec') ? 'dec' : terms.some((t) => t.kind === 'frac') ? 'frac' : 'int');
    const score = L.scoreTask(terms, ops);
    const cap = capFor(op, terms.length);
    return `| ${label} | ${text} = ${ans} | ${terms.length} | ${f1(score)} | ${score <= cap ? 'так' : '**ні, вище стелі ' + cap + '**'}${note ? ' · ' + note : ''} |`;
  }).join('\n');
  const head = '| Що показує | Приклад | Чисел | Бали | У грі? |\n| --- | --- | --- | --- | --- |\n';
  const md = `# Складність числа: чому \`2 500 ÷ 100\` легше за \`2 539 ÷ 122\`

Кількість цифр майже нічого не каже про складність. \`2 586 ÷ 2\` і \`2 500 ÷ 100\` мають по чотири цифри, але перше — це чотири кроки ділення, а друге — «забери два нулі». Тому складність
завдання в цій грі — це **бал**, який рахується з того, яку роботу треба зробити в голові. Бал рахує скрипт (\`build/lib.mjs\`, \`scoreTask\`) для **кожного** завдання, і саме за ним рівні
добирають завдання. Він стосується додавання, віднімання, множення й ділення однаково.

## 1. Що додає бали

| Дія | Що рахуємо | Бали |
| --- | --- | --- |
| Усі | старт (читання прикладу) | 0,5 |
| Усі | кожне число понад два | +0,6 |
| Додавання, віднімання | кожен розряд, у якому є ненульова цифра (нулі «безкоштовні») | 0,5 за розряд |
| Додавання, віднімання | кожен перенос через розряд / «позичання» | +1 |
| Множення | кожна пара ненульових цифр (\`2 × 8\`, \`3 × 8\` …) | 0,15 + добуток цифр ÷ 60 (\`7 × 8\` важче за \`2 × 3\`) |
| Множення | кожна пара цифр понад першу — додавання часткових добутків | +0,6 |
| Множення | нулі (30 × 40) | до +0,5 |
| Ділення | дільник — степінь десяти (÷ 10, ÷ 100) | 0,3 (майже безкоштовно) |
| Ділення | кожна цифра частки | 0,7 + складність дільника: цифра — \`дільник ÷ 20\`, кілька цифр — по 1 за кожну |
| Ділення | цифра частки «0» | 0,2 |
| Десяткові | кожен знак після коми; різна кількість знаків у числах | +0,2 за знак; +0,4 |
| Десяткові | множення / ділення: поставити кому | +0,4 (+0,1 за знак) |
| Дроби | спільний знаменник: однакові / один кратний іншому / різні | 0,4 / 1,2 / 2,4 |
| Дроби | скоротити результат; перевести неправильний дріб у мішане число | +0,6; +0,5 |
| Дроби | мішане число як доданок | +0,6 (у множенні +1) |
| Дроби | ділення: перевернути дільник | +0,8 |
| Різні типи | перевести дріб у десятковий (знаменники 2, 4, 5, 10; інші) | +1,2 (+0,4) на дріб |
| Від’ємні | є хоч одне від’ємне; результат перетнув нуль; «мінус від’ємне» | +0,6; +0,8; +0,8 |
| Вирази | кожна пара дужок; порядок дій (+ і × разом) | +0,6; +0,8 |

Шкала: **до 2** — дуже легко; **2–4** — легко; **4–6** — середньо; **6–8** — важко; **понад 8** — дуже важко.

## 2. Приклади (пораховані скриптом)

### Ділення

${head}${rows('div', [
    ['дільник — степінь десяти', [I(2500), I(100)], ['÷']],
    ['табличне ділення', [I(56), I(7)], ['÷']],
    ['чотири кроки на цифру', [I(2586), I(2)], ['÷']],
    ['двоцифровий дільник 12', [I(132), I(12)], ['÷']],
    ['тризначний дільник', [I(2584), I(136)], ['÷'], 'той самий клас, що й 2 586 ÷ 136'],
    ['тризначний дільник', [I(2562), I(122)], ['÷'], 'аналог \`2 539 ÷ 122\`'],
  ])}

### Множення

${head}${rows('mul', [
    ['маленька таблиця', [I(2), I(3)], ['×']],
    ['велика таблиця', [I(6), I(7)], ['×']],
    ['круглі числа', [I(30), I(40)], ['×']],
    ['трицифрове × 2', [I(236), I(2)], ['×']],
    ['трицифрове × 8', [I(236), I(8)], ['×']],
    ['двоцифрове × 11', [I(14), I(11)], ['×']],
    ['трицифрове × трицифрове', [I(236), I(154)], ['×']],
  ])}

### Додавання

${head}${rows('add', [
    ['круглі', [I(300), I(400)], ['+']],
    ['без переносу', [I(345), I(124)], ['+']],
    ['один перенос', [I(27), I(15)], ['+']],
    ['три переноси', [I(345), I(678)], ['+']],
    ['великі, але круглі', [I(25000), I(40000)], ['+']],
    ['чотирицифрові', [I(3465), I(2876)], ['+']],
  ])}

### Віднімання

${head}${rows('sub', [
    ['круглі', [I(700), I(300)], [MINUS]],
    ['один «позичений» десяток', [I(52), I(17)], [MINUS]],
    ['кілька позичань', [I(703), I(478)], [MINUS]],
    ['чотирицифрові', [I(6465), I(2876)], [MINUS]],
  ])}

### Десяткові, дроби, від’ємні, змішані типи

${head}${rows('add', [
    ['десяті', [D(3, 1), D(4, 1)], ['+']],
    ['соті, різна кількість знаків', [D(25, 2), D(145, 2)], ['+']],
    ['чотири знаки', [D(125, 4), D(375, 4)], ['+']],
    ['дроби, однакові знаменники', [F(1, 5), F(2, 5)], ['+']],
    ['дроби, один знаменник кратний', [F(1, 2), F(1, 4)], ['+']],
    ['дроби, різні знаменники', [F(1, 2), F(1, 3)], ['+']],
    ['дроби, великі знаменники', [F(7, 8), F(1, 3)], ['+']],
    ['десяткове + дріб', [D(5, 1), F(1, 4)], ['+']],
    ['через нуль', [I(2), I(-5)], ['+']],
    ['мінус від’ємне', [I(3), I(-2)], [MINUS]],
  ])}

## 3. Стеля складності

Завдання, що важчі за стелю, **у гру не потрапляють**, навіть якщо вони «в межах розряду». Стеля росте на 1 бал за кожне число понад два (ланцюжок із п’яти чисел неминуче важчий за пару).

| Гра | Стеля для двох чисел | Для чотирьох |
| --- | --- | --- |
| Додавання, віднімання | ${CAP.add} | ${CAP.add + 2} |
| Множення | ${CAP.mul} | ${CAP.mul + 2} |
| Ділення | ${CAP.div} | ${CAP.div + 2} |
| Вирази (усний рахунок, група E) | ${CAP.E} | ${CAP.E} |

Так «розумні межі» множення й ділення (README) перестають бути списком «можна / не можна» і стають однією вимогою: *не вище стелі*. Десяткові з 4 знаками після коми та сумісні групи мають
власну стелю (\`maxScore\` у рецепті блоку): наприклад, блок B9 («усе разом до чотирьох знаків») — до 16.

## 4. Як рівні добирають завдання

1. У кожного блоку є **пул кандидатів**: усі завдання, які дозволяє рецепт блоку, не вище стелі, відсортовані за балом.
2. Для рівня номер \`i\` з \`L\` у блоці береться **позиція в пулі** (квантиль) \`0,7 · i/(L−1) + 0,3 · k/4\`, де \`k\` — номер завдання на рівні (0…4):
   чим далі в блоці, тим важчі числа; у межах рівня п’ять завдань ідуть від легшого до важчого.
3. Кількість чисел (2 → 3 → 4 → 5) росте окремо і разом з балами: рівень, де з’являється третє число, має інший пул і не «збиває» складність чисел.
4. **Бічне завдання** береться з того самого пулу в тій самій позиції (бал майже такий самий), але з іншими числами.
5. Нова тема (наприклад, початок групи десяткових) починається з легких чисел — складність теми і складність чисел не плутаються: це видно в таблицях, де бали знову падають на першому рівні блоку.

У таблицях рівнів колонка **Бали** показує бал кожного з п’яти нових завдань у тому порядку, у якому записані приклади.

## 5. Що перевірити тестом

- \`scoreTask\` для відомих прикладів вище дає ті самі бали (щоб модель не «попливла» при правках);
- усі завдання пака не вище стелі свого блоку;
- у межах блоку середній бал нових завдань не падає від рівня до рівня більш як на 1,0 (на малих пулах трапляються дрібні «просідання»);
- \`2 500 ÷ 100\` < \`2 586 ÷ 2\` < \`2 584 ÷ 136\` (порядок за складністю);
- бічне завдання відрізняється від нового балом не більше ніж на 1,5.
`;
  fs.writeFileSync(path.join(OUT, 'складність_чисел.md'), md);
}

writeModel();
const summary = {};
const built = {};
for (const game of ['add', 'sub', 'mul', 'div']) {
  built[game] = buildSimple(game);
  summary[game] = writeSimple(game, built[game]);
}
const mixed = buildMixed();
writePacks(built);
writePacks({ mixed });
summary.mixed = writeMixed(mixed);
console.log(JSON.stringify(summary));
