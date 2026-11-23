/** A sheet to print (`build/extras.ts`): «Print» opens the browser's window, «New sums» puts the next variant of the page's in its place. */
import { countSheetPrint } from './analytics/index.ts';
import { gated } from './sheet-gate.ts';

type Row = { q: string; a: string };

const escaped = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function wireSheet(): void {
  const paper = document.querySelector<HTMLElement>('[data-sheet]');
  if (!paper) return;
  const rows = paper.querySelector<HTMLElement>('[data-sheet-rows]');
  const answers = paper.querySelector<HTMLElement>('[data-sheet-answers]');
  const variants = JSON.parse(document.getElementById('sheet-variants')?.textContent ?? '[]') as Row[][];
  let shown = 0;

  document.querySelector('[data-sheet-print]')?.addEventListener('click', () => {
    gated(() => {
      countSheetPrint(paper.dataset.sheet ?? '');
      window.print();
    });
  });
  document.querySelector('[data-sheet-new]')?.addEventListener('click', () => {
    if (!rows || !answers || variants.length < 2) return;
    shown = (shown + 1) % variants.length;
    // The same marks the build draws (`sheetRows`), so the print-out does not change its look.
    rows.innerHTML = variants[shown].map((row) => `<li>${escaped(row.q)} <span class="blank"></span></li>`).join('');
    answers.innerHTML = variants[shown].map((row) => `<li>${escaped(row.q.replace(/\s*=$/, '').replace('◯', '?'))} → <b>${escaped(row.a)}</b></li>`).join('');
  });
}
