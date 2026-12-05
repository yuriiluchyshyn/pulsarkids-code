# Перший прогін когнітивного аудиту й план воронок

> 2026-12-05, джерело: `docs/archive/2026-12-05/[PK] SPEC_Website_TwoStep_Demo_And_Cognitive_Funnels_v1` (§5–7). Відкладено, бо потрібні тестові акаунти власника й справжній прогін дослідження.

Інструменти вже є в модулі UX-досліджень (`wonderkids-marketing-handoff/docs/ux-research/`):

- вхід під роллю: `smm-webportal/tools/ux-research/login-state.mjs` + `WonderKids/.secrets/audit-accounts.env` (зразок `audit-accounts.env.example`); «Сімейний» — лише dev із пісочницею Stripe;
- прохід із цим станом: `walk.mjs start … --storage <стан>` / `capture.mjs --storage`;
- план воронок: скіл `ux-research-funnels` → `FUNNELS_PLAN.md`.

Що лишилось:

1. Власник створює акаунти Free і Family й заповнює `.secrets/audit-accounts.env`.
2. Прогін дослідження «мама чи тато дитини 4–10» на сайті + кабінеті + пейволі (ролі free, family), звіт `ux-research-analysis`, потім `ux-research-funnels`.
3. Портал «Дослідження» має сам передавати `--storage` ролі (зараз — лише вручну).
4. Подія аналітики «демо справді почалося» (відповідь 200 від `POST /api/demo/start`): зараз `trial_click` / `Lead` рахують лише натискання кнопки. Без неї CR1 у плані воронок міряється неточно (MISSING).
