import type { AskingLetter, MailAnswer, MailBlock, MailKind, MailingId } from '@/core/account/api/client';

/** What each letter is, as the owner reads it. */
export const MAIL_KIND: Record<MailKind, string> = {
  digest: 'Щотижневий звіт',
  engagement_0: 'Залучення · день 0',
  engagement_1: 'Залучення · день 1',
  engagement_3: 'Залучення · день 3',
  engagement_7: 'Залучення · день 7',
  engagement_14: 'Залучення · день 14',
  locked_games: 'Закриті ігри',
  offers: 'Пропозиції',
  marketing: 'Новини',
  referral: 'Запрошення друзів',
  withdrawal: 'Відмова від договору',
  inactive: 'Неактивний акаунт',
  notice: 'Зміни умов',
  preview: 'Перегляд звіту',
  feedback: 'Лист із сайту',
  reply: 'Відповідь на лист із сайту',
  answer: 'Ваша відповідь',
  inbound: 'Отриманий лист',
  invoice: 'Рахунок',
  billing: 'План',
};

export const MAILING: Record<MailingId, { title: string; when: string }> = {
  digest: { title: 'Звіт щотижня', when: 'П’ятниця, 18:30 за часом родини' },
  engagement: { title: 'Програма залучення', when: 'П’ять листів: день 0 — через 15 хвилин, дні 1, 3, 7, 14 — увечері 18:00–20:30' },
  news: { title: 'Новини щотижня', when: 'Ще не надсилаються' },
};

/** Why an account gets no letters. */
export const MAIL_BLOCK: Record<MailBlock, string> = {
  off: 'програму вимкнено для всіх',
  disabled: 'акаунт вимкнено',
  stopped: 'зупинено власником',
  opted_out: 'відписалися самі',
  no_consent: 'немає згоди на листи',
  paid_plan: 'має платний план',
  no_report: 'план не має звіту',
  failed: 'лист не приймають: надішли ще раз',
  done: 'усі листи надіслано',
};

/** The kinds of the letters' templates in Resend (the alias without its language, `pulsar-kids-mail-templates/resend/templates.json`). */
export const TEMPLATE_KIND: Record<string, string> = {
  'engagement-day-zero': 'Залучення · день 0',
  'engagement-day-one-played': 'Залучення · день 1, уже грали',
  'engagement-day-one-new': 'Залучення · день 1, ще не грали',
  'engagement-day-three-played': 'Залучення · день 3, уже грали',
  'engagement-day-three-new': 'Залучення · день 3, ще не грали',
  'engagement-day-seven-played': 'Залучення · день 7, уже грали',
  'engagement-day-seven-new': 'Залучення · день 7, ще не грали',
  'engagement-day-fourteen-played': 'Залучення · день 14, уже грали',
  'engagement-day-fourteen-new': 'Залучення · день 14, ще не грали',
  'engagement-day-one': 'Залучення (старий) · день 1',
  'engagement-day-three': 'Залучення (старий) · день 3',
  'engagement-day-seven': 'Залучення (старий) · день 7',
  engagement: 'Залучення (старий, один на всі дні)',
  digest: 'Щотижневий звіт',
  'locked-games': 'Закриті ігри',
  withdrawal: 'Відмова від договору',
  inactive: 'Неактивний акаунт',
  notice: 'Зміни умов',
};
export const TEMPLATE_LANG: Record<string, string> = { uk: 'Українська', en: 'English', pl: 'Polski' };

/** The questions of the letters and their answers, as the owner reads them. */
export const ASKING_LETTER: Record<AskingLetter, string> = {
  day_3: 'День 3, ще не грали: що завадило?',
  day_14: 'День 14, уже грали: що вирішальне?',
};
export const ANSWER: Record<MailAnswer, string> = {
  no_time: 'Не було часу',
  no_sign_in: 'Не вдалося увійти',
  no_game: 'Не знайшли гру для свого віку',
  not_now: 'Поки неактуально',
  other: 'Інше',
  free_enough: 'Вистачає безкоштовного',
  too_expensive: 'Задорого',
  still_looking: 'Ще придивляємося',
  missing: 'Бракує чогось',
};
