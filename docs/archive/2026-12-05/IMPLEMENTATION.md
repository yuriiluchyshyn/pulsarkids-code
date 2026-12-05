# 2026-12-05 — опрацювання docs/inbox

Обидва документи — ті самі байт у байт, що й 2026-12-04 (`docs/archive/2026-12-04/[PK] SPEC_Landing_…`, `wonderkids-marketing-handoff/docs/archive/2026-12-04/ux_cro.md`). Власник 2026-12-05 доручив переробити сайт за ними: специфікація — що змінити, посібник UX/CRO — принципи.

## Зроблено (код + тести, не задеплоєно)

- **Сайт, головна:** заголовок з віком («Навчальні ігри для дітей 4–10 років»), опис ≤ 75 знаків, одна жовта кнопка «Почати безкоштовно» (реєстрація), три галочки (безкоштовно без картки · акаунт створює дорослий · три мови), рядок до цін; зірка летить у кнопку (`src/scripts/cue.ts`: лише `transform`/`opacity`, `prefers-reduced-motion`, прихована вкладка, кнопка поза екраном, фокус у полі); «Для чого» — 3 картки по одному реченню, без кнопки; галактики — компактні картки; блок чисел прибрано; «Як почати» — 3 кроки; кнопка лише вгорі й унизу. Телефон 390×844: кнопка закінчується на 311 px; сторінка ~7,4 екрана замість 12; ~460 слів замість 845.
- **Шапка:** «Увійти» — контурна; мова видна на телефоні.
- **Cookie:** смуга на телефоні, 18 % екрана замість 31 %.
- **Ціни:** чесний заголовок; під кнопкою — що буде після неї (пробний період, лист перед оплатою, скасування) і рядок-щит.
- **Сторінки ігор:** під «Грати в цю гру» — попередження про акаунт батьків.
- **F1 (P0):** `/play/try` вів на вхід, а не на реєстрацію — гра встигала відмалюватися й перебивала перенаправлення; `beginDemo()` тепер повертає `true`, і `main.tsx` не рендерить.
- **F2 (P0):** посилання з реклами чи кампанії лишає мову своєї адреси (`campaignLink`).
- **Аналітика:** `trial_click` (GA4) і `Lead` (Meta) рахують і кнопки реєстрації (`START_LINKS`), бо головні кнопки більше не йдуть через `/play/try`.
- Документи: `site-structure.md` (рішення 2026-12-05), `code-guide/public-site.md`, `trial-game.md`, `analytics.md`, бізнес-документ §4.3; тест-кейси `docs/test-cases/site/landing-simplification.md`.

## Чекає погодження власника

- **Демо за email** — `docs/specs/features/email-demo-access.feature` (чернетка) → API, база (окреме «так» на SQL), Auth0 перед оплатою, лист «Ви почали демо». Після нього головна кнопка стане «Спробувати демо» з полем email.
- **Гра: 4 фокусні зони й горизонтальний режим** — `docs/future/architecture/demo-by-email.md` §6; не входило в «сайт».
- Тексти форми Auth0 (Universal Login) і `ui_locales` — зміна в Auth0, не в коді.

## Не взято (і чому)

- Телефон із кадром гри в першому екрані (F3) — власник 2026-11-25 пробував і повернув перший екран; лишено Сонячну систему тлом.
- Ціна «за день», «оберуть 78 % батьків», рейтинги, «50 000 батьків» з посібника — немає справжніх даних; вигадані цифри не пишемо.
- «Поки ви відпочиваєте» — суперечить правилу реклами (навчання, а не «займіть дитину»).
- Декой-тариф на 6 місяців, упорядкування від дорожчого — зміна каталогу Stripe, окреме рішення власника (скіл `stripe-changes`).

---

# 2026-12-05 (вечір) — `[PK] SPEC_Website_TwoStep_Demo_And_Cognitive_Funnels_v1`

Реалізовано частково; решту перекрито вже зробленим або відкладено (власник погодив план 2026-12-05: «Так.»).

## Розкладання
- §1–2 сайт: Two-Step CTA, перший екран, скорочення тексту, зірка → `website/` (коміт `ee7bc97`), `docs/architecture/website-code-implementation/site-structure.md`, `docs/architecture/demo-access.md`, TC-LAND-001/002/006, TC-DEMO-001.
- §3 API (`wk_demo_sessions`, cookie `pk_demo`, `GET/PUT /api/demo/state`) — **перекрито** `docs/architecture/demo-access.md`: демо — звичайний непідтверджений `wk_parents` (`confirmed_at`), сесії — JWT у фрагменті адреси; окремої таблиці й стану не треба (коміт `9a3d246`).
- §4 наука → `wonderkids-marketing-handoff/.claude/skills/ux-research-analysis/science.md` (усе вже було; додано «мідріаз», а «понад 80 % фіксацій» позначено як без джерела).
- §5 рушій, акаунти, сценарії, персона → наявний модуль UX-досліджень у handoff: новий `tools/ux-research/login-state.mjs` + `audit-accounts.env.example`, розділ «Ролі з акаунтом» у `ux-research-persona-walk`, рядок у `docs/ux-research/technical.md`. Сценарії й персона — наявні кроки `ux-research-persona` / сценарії майстра.
- §6.1 зовнішні скіли: поставлено `frontend-design` (anthropics/skills) і `ui-ux-pro-max` (nextlevelbuilder) у `WonderKids/.agents/skills/` після прочитання; `page-cro`, `signup-flow-cro`, `paywall-upgrade-cro` не ставились — дублюють `cro`, `signup`, `paywalls`.
- §6.2–6.3 скіли `cognitive-ui-audit` / `sales-funnel-architect` → не окремими скілами: аудит — це наявний `ux-research-analysis`, воронки — новий `wonderkids-marketing-handoff/.claude/skills/ux-research-funnels` (`FUNNELS_PLAN.md`, CR1–CR4 зі справжніми подіями GA4 і пікселя).
- §7 перший прогін і звіти — відкладено → `docs/future/architecture/cognitive-audit-first-run.md` (потрібні акаунти власника).

## Відхилення від документа
- «Як почати» (3 кроки) не повернуто — власник прибрав його 2026-12-05.
- «16 ігор у Basic» і «Без реєстрації» не взято (кількість ігор не з каталогу; правило «ніколи не казати "без реєстрації"»).
- `scripts/audit-capture.mjs` не створено: знімки й прохід уже робить `tools/ux-research/` у handoff; додано лише вхід під роллю.

## Перевірки
- `node --check login-state.mjs` ✅; справжній вхід не перевірено — акаунтів ще нема.
- `ui-ux-pro-max` `search.py` запускається (Python без залежностей, мережі не використовує, крім посилань на Google Fonts у прев'ю).

## Оновлена документація
- handoff: `docs/ux-research/technical.md`, `ux-research-persona-walk/SKILL.md`, `ux-research-analysis/science.md`, новий `ux-research-funnels/SKILL.md`.
- корінь: `.claude/skills/README.md` (рядок про `frontend-design`, `ui-ux-pro-max`).
- `docs/future/architecture/cognitive-audit-first-run.md`.
