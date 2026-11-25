/**
 * The parents' questions (PRD v4.1 §4): the topic chips and the search box of the questions page, and Tap-to-Read
 * of the answers on every list of questions — a tap on an answer reads it aloud in the page's language (the
 * browser's own voice; a new tap cuts the one before). The question itself is the accordion's control: it only
 * opens and closes.
 */
import { wireQuestions } from './disclosure.ts';

const VOICE: Record<string, string> = { uk: 'uk-UA', en: 'en-GB', pl: 'pl-PL' };

function wireReading(): void {
  if (!('speechSynthesis' in window)) return;
  let lit: HTMLElement | null = null;
  document.querySelectorAll<HTMLElement>('.faq-item p').forEach((answer) => {
    answer.addEventListener('click', (event) => {
      if ((event.target as Element).closest('a') || window.getSelection()?.toString()) return;
      speechSynthesis.cancel();
      lit?.classList.remove('tap-reading');
      const words = new SpeechSynthesisUtterance(answer.innerText);
      words.lang = VOICE[document.documentElement.lang] ?? document.documentElement.lang;
      lit = answer;
      answer.classList.add('tap-reading');
      words.onend = words.onerror = () => answer.classList.remove('tap-reading');
      speechSynthesis.speak(words);
    });
  });
}

function wireFilter(): void {
  const tools = document.querySelector<HTMLElement>('[data-faq-tools]');
  if (!tools) return;
  const items = [...document.querySelectorAll<HTMLDetailsElement>('.faq-item[data-topic]')];
  const search = tools.querySelector<HTMLInputElement>('input[type="search"]');
  const chips = [...tools.querySelectorAll<HTMLButtonElement>('[data-topic-chip]')];
  const empty = document.querySelector<HTMLElement>('[data-faq-empty]');
  let topic = 'all';
  const apply = () => {
    const query = (search?.value ?? '').trim().toLocaleLowerCase();
    let shown = 0;
    for (const item of items) {
      const fits = (topic === 'all' || item.dataset.topic === topic) && (!query || item.innerText.toLocaleLowerCase().includes(query));
      item.hidden = !fits;
      if (fits) shown += 1;
    }
    if (empty) empty.hidden = shown > 0;
  };
  chips.forEach((chip) =>
    chip.addEventListener('click', () => {
      topic = chip.dataset.topicChip ?? 'all';
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      apply();
    }),
  );
  search?.addEventListener('input', apply);
}

export function wireFaq(): void {
  wireQuestions();
  wireReading();
  wireFilter();
}
