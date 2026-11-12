/**
 * The sheet maker of `/worksheets/` (`build/extras.ts` stands its controls in the page): the parent chooses the
 * subject, the age and the pages, and the A4 sheets on the right are drawn anew at once. «Print» prints only them
 * (`@media print` in `printables.css`). The sums and flags are the game's (`#printables-data`), the words the
 * page's language (`#printables-words`), the QR code into the parents' sign-up is drawn at build time
 * (`#printables-qr`). Loaded only on that page (`inner.ts`).
 */
import type { CatalogPrintables, PrintableDifficulty, PrintableLang, PrintableOp } from '@pulsar/catalog/printables';
import { countSheetPrint } from '../analytics/index.ts';
import { clampPages, flagSheet, mathSheet, MAX_PAGES, PRINTABLE_OPS, SIGNS, type MathTask, type PrintableSubject, type SheetConfig } from './engine.ts';

/** The words a sheet prints (`sheets.maker.*` of the page's dictionary). */
interface Words {
  age: string;
  level: Record<PrintableSubject, Record<PrintableDifficulty, string>>;
  title: Record<PrintableSubject, string>;
  flagsAsk: string;
  answers: string;
  name: string;
  date: string;
  time: string;
  scan: string;
  again: Record<PrintableSubject, string>;
}

/** A4 at 96 dpi: a page is drawn this wide and scaled to the panel. */
const PAGE_PX = 794;

const escaped = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fill = (text: string, params: Record<string, string | number>): string => text.replace(/\{(\w+)\}/g, (_, key: string) => String(params[key] ?? ''));
const json = <T>(id: string): T | null => {
  const text = document.getElementById(id)?.textContent;
  return text ? (JSON.parse(text) as T) : null;
};

/** One sum as printed: a row «14 + 8 = ____», or a column with the places lined up. */
function taskHtml(task: MathTask, answer: boolean): string {
  const terms = task.numbers.map(String).join(` ${SIGNS[task.op]} `);
  if (task.column && !answer) {
    const [a, b] = task.numbers.map(String);
    const width = Math.max(a.length, b.length, String(task.answer).length) + 1;
    return `<div class="pm-col"><span class="pm-i">${task.index}.</span><span class="pm-col-body" style="--w:${width}ch"><span>${a}</span><span><b>${SIGNS[task.op]}</b>${b}</span><span class="pm-col-line"> </span></span></div>`;
  }
  return `<div class="pm-row"><span class="pm-i">${task.index}.</span><span>${terms} = ${answer ? `<b>${task.answer}</b>` : '<span class="pm-blank"></span>'}</span></div>`;
}

export function wirePrintables(): void {
  const root = document.querySelector<HTMLElement>('[data-printables]');
  const data = json<CatalogPrintables>('printables-data');
  const words = json<Words>('printables-words');
  const area = document.getElementById('printable-sheet-area');
  if (!root || !data || !words || !area) return;
  const lang = (document.documentElement.lang || 'en') as PrintableLang;
  const qr = document.getElementById('printables-qr')?.innerHTML ?? '';
  const host = root.dataset.host ?? '';

  const subjectAsked = new URLSearchParams(window.location.search).get('subject');
  const config: SheetConfig = {
    subject: subjectAsked === 'flags' ? 'flags' : 'math',
    operations: { add: true, sub: true, mul: false, div: false },
    difficulty: 2,
    format: 'row',
    pageCount: 1,
    answers: true,
    fields: true,
  };
  let seed = Math.floor(Math.random() * 2 ** 31);

  const all = <T extends Element>(selector: string): T[] => [...root.querySelectorAll<T>(selector)];
  const slider = root.querySelector<HTMLInputElement>('[data-pm-difficulty]');
  const pages = root.querySelector<HTMLInputElement>('[data-pm-pages]');

  /** One A4 page: the head, what is on it, the foot with the logo, the address and the QR code. */
  const page = (number: number, total: number, heading: string, body: string): string =>
    `<div class="pm-frame"><div class="pm-a4">` +
    `<div class="pm-head"><div class="pm-title"><span class="pm-brand"><img src="/favicon.svg" alt="" width="36" height="36" />${escaped(heading)}</span><span class="pm-age">${escaped(fill(words.age, { age: data.ages[config.difficulty] }))}</span></div>` +
    (config.fields && number === 1 ? `<div class="pm-fields"><span>${escaped(words.name)} ____________________</span><span>${escaped(words.date)} __________</span><span>${escaped(words.time)} ______</span></div>` : '') +
    `</div>${body}` +
    `<div class="pm-foot"><img src="/favicon.svg" alt="" width="40" height="40" /><div class="pm-foot-text"><b>Pulsar Kids</b><span>${escaped(words.scan)}</span><span class="pm-host">${escaped(host)}</span></div><span class="pm-num">${number}/${total}</span><div class="pm-qr">${qr}</div></div>` +
    `</div></div>`;

  const draw = (): void => {
    // The controls follow the choice.
    all<HTMLButtonElement>('[data-pm-subject]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pmSubject === config.subject)));
    all<HTMLButtonElement>('[data-pm-format]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pmFormat === config.format)));
    all<HTMLButtonElement>('[data-pm-age]').forEach((b) => b.classList.toggle('on', Number(b.dataset.pmAge) === config.difficulty));
    all<HTMLElement>('[data-pm-only]').forEach((el) => (el.hidden = el.dataset.pmOnly !== config.subject));
    if (slider) slider.value = String(config.difficulty);
    if (pages) pages.value = String(config.pageCount);
    all<HTMLButtonElement>('[data-pm-step]').forEach((b) => (b.disabled = Number(b.dataset.pmStep) > 0 ? config.pageCount >= MAX_PAGES : config.pageCount <= 1));
    const ageLine = root.querySelector('[data-pm-age-line]');
    if (ageLine) ageLine.textContent = fill(words.age, { age: data.ages[config.difficulty] });
    const levelLine = root.querySelector('[data-pm-level]');
    if (levelLine) levelLine.textContent = words.level[config.subject][config.difficulty];
    const again = root.querySelector('[data-pm-again] span:last-child');
    if (again) again.textContent = words.again[config.subject];

    // The sheets.
    const title = words.title[config.subject];
    if (config.subject === 'math') {
      const sheet = mathSheet(data.math, config, seed);
      const total = sheet.length + (config.answers ? 1 : 0);
      area.innerHTML =
        sheet.map((tasks, p) => page(p + 1, total, title, `<div class="pm-grid${config.format === 'column' ? ' pm-grid-cols' : ''}">${tasks.map((t) => taskHtml(t, false)).join('')}</div>`)).join('') +
        (config.answers ? page(total, total, words.answers, `<div class="pm-grid pm-grid-answers">${sheet.flat().map((t) => taskHtml(t, true)).join('')}</div>`) : '');
    } else {
      const sheet = flagSheet(data.flags, lang, config, seed);
      const total = sheet.length + (config.answers ? 1 : 0);
      area.innerHTML =
        sheet
          .map((tasks, p) =>
            page(p + 1, total, title, `<p class="pm-ask">${escaped(words.flagsAsk)}</p><div class="pm-flags">${tasks.map((t) => `<div class="pm-flag"><span class="pm-i">${t.index}.</span><span class="emoji pm-flag-pic">${t.flag}</span><span class="pm-flag-line"></span></div>`).join('')}</div>`),
          )
          .join('') +
        (config.answers ? page(total, total, words.answers, `<div class="pm-grid pm-grid-flag-answers">${sheet.flat().map((t) => `<div class="pm-row"><span class="pm-i">${t.index}.</span><span class="emoji">${t.flag}</span> <b>${escaped(t.answer)}</b></div>`).join('')}</div>`) : '');
    }
  };

  // The controls.
  all<HTMLButtonElement>('[data-pm-subject]').forEach((b) =>
    b.addEventListener('click', () => {
      config.subject = b.dataset.pmSubject === 'flags' ? 'flags' : 'math';
      draw();
    }),
  );
  all<HTMLInputElement>('[data-pm-op]').forEach((box) => {
    box.checked = config.operations[box.dataset.pmOp as PrintableOp];
    box.addEventListener('change', () => {
      const op = box.dataset.pmOp as PrintableOp;
      if (PRINTABLE_OPS.includes(op)) config.operations[op] = box.checked;
      draw();
    });
  });
  slider?.addEventListener('input', () => {
    config.difficulty = Number(slider.value) as PrintableDifficulty;
    draw();
  });
  all<HTMLButtonElement>('[data-pm-age]').forEach((b) =>
    b.addEventListener('click', () => {
      config.difficulty = Number(b.dataset.pmAge) as PrintableDifficulty;
      draw();
    }),
  );
  all<HTMLButtonElement>('[data-pm-format]').forEach((b) =>
    b.addEventListener('click', () => {
      config.format = b.dataset.pmFormat === 'column' ? 'column' : 'row';
      draw();
    }),
  );
  pages?.addEventListener('change', () => {
    config.pageCount = clampPages(Number(pages.value));
    draw();
  });
  all<HTMLButtonElement>('[data-pm-step]').forEach((b) =>
    b.addEventListener('click', () => {
      config.pageCount = clampPages(config.pageCount + Number(b.dataset.pmStep));
      draw();
    }),
  );
  root.querySelector<HTMLInputElement>('[data-pm-answers]')?.addEventListener('change', (e) => {
    config.answers = (e.target as HTMLInputElement).checked;
    draw();
  });
  root.querySelector<HTMLInputElement>('[data-pm-fields]')?.addEventListener('change', (e) => {
    config.fields = (e.target as HTMLInputElement).checked;
    draw();
  });
  root.querySelector('[data-pm-again]')?.addEventListener('click', () => {
    seed += 1;
    draw();
  });
  all<HTMLButtonElement>('[data-pm-print]').forEach((b) =>
    b.addEventListener('click', () => {
      countSheetPrint(`printables:${config.subject}`);
      window.print();
    }),
  );

  // The preview: real A4 pages scaled to the panel.
  const fit = (): void => area.style.setProperty('--k', String(Math.min(1, area.clientWidth / PAGE_PX)));
  new ResizeObserver(fit).observe(area);
  fit();
  draw();
}
