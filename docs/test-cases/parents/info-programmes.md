# Інформаційні програми START_PROGRAM і RETURN_PROGRAM

Область: parents
Код: `api/…/mail/core/Programmes.java`, `mail/model/InfoProgramme.java`, `mail/service/ProgrammeLetters.java`, `asyncjobs/MailJobs.programmes`, `game/src/pages/admin/ProgrammesSwitch.tsx`, `scripts/programme-templates.mjs`, `pulsar-kids-mail-templates/programmes/`
Опис: `docs/architecture/emails.md` («Інформаційні програми»), `docs/specs/features/info-programmes.feature` (сценарії `@api` виконуються самі)

## TC-PROG-001 — вимикач в адмінці

- **Пріоритет:** P1
- **Тип:** manual
- **Кроки:** адмінка → «Налаштування» → «Інформаційні програми»: подивитися число листів у Brevo; увімкнути, вимкнути.
- **Очікування:** START_PROGRAM 17, RETURN_PROGRAM 30 (після деплою шаблонів); перемикання питає підтвердження й зберігається; Brevo недоступний — «—» замість чисел, вимикач працює.

## TC-PROG-002 — лист START_PROGRAM приходить і не повторюється

- **Пріоритет:** P1
- **Тип:** manual (prod, тестовий акаунт)
- **Кроки:**
  1. Тестовий акаунт, діти не грали; у Brevo в контакті поставити `START_PROGRAM_AT` на 4 дні тому (або чекати 3 дні після реєстрації); програми ввімкнено.
  2. Дочекатися вечора 17:00–21:00 за часом акаунта.
  3. Відкрити контакт у Brevo.
- **Очікування:** прийшов один лист `START_PROGRAM-…` мовою кабінету, кнопка веде в кабінет з `utm_medium=start_program`; у контакті тема додалася до `START_PROGRAM_SENT`, `START_PROGRAM_AT` — час листа; наступного вечора листа немає.

## TC-PROG-003 — вигляд у поштовиках

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:** надіслати собі по одному листу кожної програми (з картинкою й без) у Gmail (веб і телефон), Apple Mail, Outlook.
- **Очікування:** шапка зі знаком, тези з іконками, картинка гри по центру, одна золота кнопка, підвал із «Керувати листами або відписатися»; прехедер видно в списку листів, а в самому листі — ні.
