// Завдання T0001–T0005 з оригіналів паків (docs/archive/2026-11-25/[PK] GAME_history_*_v1.md) — ручні, тож
// підписи карток у них подекуди інші, ніж у решті пака («Вольфганг Моцарт», «Лампочка», «Електричний трамвай (1880)»).
// canonize() дає кожній картці назву з даних пака за її id, щоб одна постать чи винахід мали одну назву всюди.
//   alias   — id оригіналу → id даних (leonardo → davinci);
//   replace — id картки, якої в паку цієї країни немає → id картки з даних (вона стає на те саме місце);
//   text    — точні заміни в текстах: [[id завдання, старе, нове], …] (кожна мова — окремим рядком).

const clone = (v) => JSON.parse(JSON.stringify(v));

function walk(value, fn) {
  if (typeof value === 'string') return fn(value);
  if (Array.isArray(value)) return value.map((v) => walk(v, fn));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, fn)]));
  return value;
}

export function canonize(tasks, dataFor, { alias = {}, replace = {}, text = [] } = {}) {
  return tasks.map((task) => {
    const data = dataFor(task);
    const known = (id) => data[alias[id] ?? id];
    const card = (o) => {
      if (replace[o.id]) {
        const p = data[replace[o.id]];
        if (!p) throw new Error(`${task.id}: replace ${o.id} → ${replace[o.id]} is missing in the data`);
        return { id: replace[o.id], emoji: p.emoji, label: clone(p.name) };
      }
      const p = known(o.id);
      return p ? { ...o, label: clone(p.name) } : o;
    };
    let out = { ...task };
    for (const list of ['options', 'items', 'cards']) if (out[list]) out[list] = out[list].map(card);
    if (out.caption) {
      const p = known(out.key.split('puzzle_')[1]);
      if (p) out.caption = clone(p.name);
    }
    for (const [id, from, to] of text) {
      if (id !== task.id) continue;
      if (!JSON.stringify(out).includes(from)) throw new Error(`${task.id}: text to fix is missing: ${from}`);
      out = walk(out, (s) => s.split(from).join(to));
    }
    return out;
  });
}
