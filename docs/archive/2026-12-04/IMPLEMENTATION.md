# 2026-12-04 — опрацювання docs/inbox

- `[PK] SPEC_Legal_Docs_And_Cookie_Banner_v1.md` — дублікат (байт у байт) `docs/archive/2026-11-25/[PK] SPEC_Legal_Docs_And_Cookie_Banner_v1 (2).md`; нічого нового не реалізовано.
  - Частина 1 (банер cookie) — реалізована 2026-11-25, див. `docs/archive/2026-11-25/IMPLEMENTATION.md`.
  - Частини 2–3 (повна заміна політики й умов) — не взято, причини в `docs/future/product/legal-docs-v1.md`; рішення власника не змінилось.

- `[PK] SPEC_Landing_Simplification_And_Email_Demo_v1.md` — **відкладено до кінця дослідження UX** (рішення власника 2026-12-04: спершу аналіз сайту, потім зміни).
  - Сайт (простіший перший екран, «Спробувати демо», вікно email, зірка), демо за email, Auth0 лише перед оплатою, лист «Ви почали демо», гра (4 зони, горизонтальний режим), безпека email → `docs/future/architecture/demo-by-email.md` (разом із рішеннями власника й поправками до специфікації).
  - Дослідження UX (скріншоти, аналіз, персони) → зроблено в `../wonderkids-marketing-handoff`: інструмент `smm-webportal/tools/ux-research/`, скіли `.claude/skills/ux-research-{analysis,persona-walk,site-map}/`, розділ порталу «Дослідження», дані `projects/pulsar-kids/research/`; опис — `wonderkids-marketing-handoff/docs/ux-research/README.md`.
  - Перше дослідження: `projects/pulsar-kids/research/runs/2026-12-04-site-baseline/` (`REPORT.md`, `IMPROVEMENTS.md`). Головне: кнопки «Грати в цю гру» / «Почати безкоштовно» відкривають **вхід** Auth0 замість реєстрації (F1); українська реклама в Польщі відкриває `/pl/` (F2).
  - Код Pulsar Kids не змінювався; база не змінювалась.
