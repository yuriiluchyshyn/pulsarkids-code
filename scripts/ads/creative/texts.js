// The words of every ad picture and video, per language: `?lang=en` on a page picks one (Ukrainian when not given).
// What they claim must be true on the site in that language — the number of games above all (57 in each language: `packages/catalog`).
window.TEXTS = {
  uk: {
    tagline: 'Навчання, схоже на пригоду',
    audience: 'Ігри українською · <b>4–10</b> років',
    games: '57 ігор<br />у дев’яти галактиках',
    subjects: ['Математика', 'Логіка', 'Мова', 'Географія', 'Астрономія', 'Історія', 'Екологія', 'Природа', 'Творчість'],
    calm: 'Спокійно для дитини<br />і для батьків',
    calmCards: ['Без програшів і таймерів', 'Без реклами', 'Час за екраном визначаєте ви'],
    hook: 'Дитина <em>вчиться</em><br />у грі, а помилка<br />дає підказку',
    values: ['Безкоштовна проба', 'Українською', 'Без реклами'],
    cta: 'Тицяйте «Грати»<br />та спробуйте демо безкоштовно!',
    play: 'Грати',
  },
  en: {
    tagline: 'Learning that feels like an adventure',
    audience: 'Learning games · ages <b>4–10</b>',
    games: '57 games<br />in nine galaxies',
    subjects: ['Math', 'Logic', 'Language', 'Geography', 'Astronomy', 'History', 'Ecology', 'Nature', 'Art'],
    calm: 'Calm for the child —<br />and for the parents',
    calmCards: ['No losing, no timers', 'No ads', 'You set the screen time'],
    hook: 'Your child <em>learns</em><br />by playing, and a mistake<br />brings a hint',
    values: ['Free to try', 'In English', 'No ads'],
    cta: 'Tap “Play” and try<br />the demo for free!',
    play: 'Play',
  },
  pl: {
    tagline: 'Nauka, która wciąga jak przygoda',
    audience: 'Gry edukacyjne · <b>4–10</b> lat',
    games: '57 gier<br />w dziewięciu galaktykach',
    subjects: ['Matematyka', 'Logika', 'Język', 'Geografia', 'Astronomia', 'Historia', 'Ekologia', 'Przyroda', 'Sztuka'],
    calm: 'Spokojnie dla dziecka<br />i dla rodziców',
    calmCards: ['Bez przegranych i bez stoperów', 'Bez reklam', 'Czas przed ekranem ustalasz Ty'],
    hook: 'Dziecko <em>uczy się</em><br />w grze, a błąd<br />daje podpowiedź',
    values: ['Za darmo na próbę', 'Po polsku', 'Bez reklam'],
    cta: 'Kliknij „Graj”<br />i wypróbuj demo za darmo!',
    play: 'Graj',
  },
}
window.LANG = new URLSearchParams(location.search).get('lang') ?? 'uk'
window.T = window.TEXTS[window.LANG]
document.documentElement.lang = window.LANG
/** Fills every `data-t="key"` (or `key.2` for an item of a list) with its words. */
window.fillTexts = () => {
  for (const el of document.querySelectorAll('[data-t]')) {
    const [key, index] = el.dataset.t.split('.')
    el.innerHTML = index === undefined ? T[key] : T[key][Number(index)]
  }
}
