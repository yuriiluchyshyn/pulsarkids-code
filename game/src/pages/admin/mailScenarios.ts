/**
 * Every scenario our letters go out by, as the owner reads it in «Пошта» → «Сценарії». A scenario is a group of
 * Brevo templates: each template's name starts with the scenario's keyword and a dash (`START_PROGRAM-first-game`,
 * `ENGAGEMENT-day-one`), so the page finds a scenario's templates in Brevo by that prefix
 * (`pulsar-kids-mail-templates/email-templates/templates.json`, `docs/architecture/emails.md`). A new scenario is also a
 * value of the API's `mail/model/MailScenario` with its source in `mail/timeline/MailTimelineSources` (the account's
 * timeline of letters, `MailTimeline.tsx`, shows its title and `when` from here).
 */
export interface MailScenario {
  /** The keyword every template of the scenario starts with, before its dash. */
  key: string;
  title: string;
  /** What sends it: our server, or one of Brevo's automations. */
  by: 'server' | 'brevo';
  when: string;
  who: string;
  /** What switches it on or stops it. */
  switch: string;
  about: string;
}

export const SCENARIO_BY: Record<MailScenario['by'], string> = {
  server: 'Сервер Pulsar Kids',
  brevo: 'Сценарій Brevo',
};

export const MAIL_SCENARIOS: MailScenario[] = [
  {
    key: 'START_PROGRAM',
    title: 'Інформаційна програма: старт',
    by: 'server',
    when: 'Увечері 17:00–21:00 за часом родини, коли 3 дні ніхто не грав і 3 дні не було листа цієї програми',
    who: 'Діти грали менше ніж у 3 різні дні (або ще ні разу)',
    switch: '«Налаштування» → «Інформаційні програми»; підписка «Поради та спеціальні пропозиції»',
    about: 'Чому варто почати: цінності гри, ситуації батьків, які вона розв’язує. Лист випадковий із ще не надісланих, кожен — один раз. Щонайменше за годину від листа залучення.',
  },
  {
    key: 'RETURN_PROGRAM',
    title: 'Інформаційна програма: повернення',
    by: 'server',
    when: 'Увечері 17:00–21:00 за часом родини, коли 5 днів ніхто не грав і 5 днів не було листа цієї програми',
    who: 'Діти грали в 3 різні дні й більше, а потім перестали',
    switch: '«Налаштування» → «Інформаційні програми»; підписка «Поради та спеціальні пропозиції»',
    about: 'Що вміє гра й кабінет батьків, цінності. Лист випадковий із ще не надісланих, кожен — один раз. Щонайменше за годину від листа залучення.',
  },
  {
    key: 'ENGAGEMENT',
    title: 'Програма залучення',
    by: 'brevo',
    when: 'Дні 0, 1, 3, 7, 14: день 0 — через 15 хвилин після входу в список, далі через 1, 2, 4 і 7 днів (сценарії «Залучення · день N»)',
    who: 'Родини на Безкоштовному з підтвердженою поштою; з дня 1 — свій лист тим, хто вже грав, і тим, хто ще ні',
    switch: '«Налаштування» → «Програма залучення»; підписка «Поради та спеціальні пропозиції»; згода, де вона потрібна',
    about: 'Користь → заперечення → пропозиція → нагадування. Дні 7 і 14 — особисті знижки; дні 3 і 14 — опитування («Пошта» → «Відповіді»).',
  },
  {
    key: 'DEMO',
    title: 'Демо почато',
    by: 'brevo',
    when: 'Одразу, як родина почала демо (сценарій «Лист демо»)',
    who: 'Нова адреса, ще не підтверджена',
    switch: 'MAIL_SENDING=on на сервері',
    about: 'Вхід у демо-кабінет без пароля, як влаштовані 7 днів демо, три завдання з гри, пропозиція «Сімейного».',
  },
  {
    key: 'PLAN_WELCOME',
    title: 'Вітання з планом',
    by: 'brevo',
    when: 'Після купівлі чи зміни плану — за подією Stripe (сценарій «Новий план»)',
    who: 'Родина, що купила Базовий, Сімейний чи Макс або перейшла на інший план',
    switch: 'Службовий: іде завжди, крім непідтвердженої адреси',
    about: 'Що відкриває план — рядками картки плану зі Stripe, і до якого дня пробний період.',
  },
  {
    key: 'WEEKLY_REPORT',
    title: 'Звіт тижня',
    by: 'brevo',
    when: 'П’ятниця, 18:30 за часом родини (сценарій «Звіт тижня»), не більше одного на тиждень',
    who: 'Родини, чий план має звіт і чиї діти грали',
    switch: 'Підписка «Звіт про дитину» в «Розсилці» родини',
    about: 'Історія про кожну дитину: як ішли завдання, чого вчилася, що повторити, ідеї для розмови, лічильники тижня.',
  },
  {
    key: 'LOCKED_GAMES',
    title: 'Закриті ігри',
    by: 'server',
    when: 'Увечері 19:00–20:00 за часом родини, не більше одного за вечір',
    who: 'Дитина відкрила гру, якої немає в плані родини',
    switch: 'Підписка «Закриті ігри» в «Розсилці» родини',
    about: 'Які ігри дитина хотіла відкрити і посилання на плани.',
  },
  {
    key: 'INACTIVE',
    title: 'Видалення неактивного акаунта',
    by: 'server',
    when: 'Один раз, за 30 днів до видалення: родина не відкривала Pulsar Kids 23 місяці',
    who: 'Акаунти на Безкоштовному без жодної активності',
    switch: '«Налаштування» → «Неактивні акаунти»; службовий — іде і тим, хто відписався',
    about: 'Попередження: що буде видалено й як зберегти акаунт — досить увійти. Через чергу листів.',
  },
  {
    key: 'NOTICE',
    title: 'Зміни умов, цін чи політики',
    by: 'server',
    when: 'Коли власник публікує зміну в «Пошта» → «Зміни умов»: умови — за 14 днів, ціни — за 30, політика — до набуття чинності',
    who: 'Ті, кого стосується зміна',
    switch: 'Службовий: іде завжди',
    about: 'Що змінюється, з якого дня, які права в родини, посилання на документ. Хто прочитав — записано як доказ.',
  },
  {
    key: 'WITHDRAWAL',
    title: 'Відмова від договору',
    by: 'server',
    when: 'Одразу після відмови від договору в кабінеті',
    who: 'Родина, що відмовилась від підписки в 14-денний строк',
    switch: 'Службовий: іде завжди',
    about: 'Підтвердження отримання відмови: дата, кінець плану, повернення грошей (якщо є).',
  },
  {
    key: 'OWNER_ANSWER',
    title: 'Відповідь власника',
    by: 'server',
    when: 'Коли власник відповідає з «Пошта» → «Листування»',
    who: 'Людина, якій відповідають',
    switch: '—',
    about: 'Слова власника у вигляді наших листів, від hello@pulsarkids.com.',
  },
  {
    key: 'SITE_LETTER',
    title: 'Лист із сайту',
    by: 'server',
    when: 'Хтось надіслав форму на сторінці «Контакти»',
    who: 'Власник (hello@pulsarkids.com); відповісти — просто відповіддю на лист',
    switch: '—',
    about: 'Тема, текст і дані того, хто написав.',
  },
];

/** The scenario a template's name belongs to: the keyword before its first dash, or null. */
export function scenarioOf(name: string | null): string | null {
  const m = name ? /^([A-Z][A-Z_]*)-/.exec(name) : null;
  return m ? m[1] : null;
}
