import type { MailBlock, MailKind, MailingId } from '@/core/account/api/client';

/** What each letter is, as the owner reads it. */
export const MAIL_KIND: Record<MailKind, string> = {
  digest: 'Щотижневий звіт',
  engagement_0: 'Залучення · день 0',
  engagement_1: 'Залучення · день 1',
  engagement_3: 'Залучення · день 3',
  engagement_7: 'Залучення · день 7',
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
  engagement: { title: 'Програма залучення', when: 'Чотири листи: дні 0, 1, 3, 7, увечері 18:00–20:30' },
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
  'engagement-day-one': 'Залучення · день 1',
  'engagement-day-three': 'Залучення · день 3',
  'engagement-day-seven': 'Залучення · день 7',
  engagement: 'Залучення (старий, один на всі дні)',
  digest: 'Щотижневий звіт',
  'locked-games': 'Закриті ігри',
  withdrawal: 'Відмова від договору',
  inactive: 'Неактивний акаунт',
  notice: 'Зміни умов',
};
export const TEMPLATE_LANG: Record<string, string> = { uk: 'Українська', en: 'English', pl: 'Polski' };
