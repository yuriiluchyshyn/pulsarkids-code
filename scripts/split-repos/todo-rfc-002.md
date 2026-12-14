
8. **Поділ бази й окремий адмін-бекенд** (RFC-002, `docs/rfc/RFC-002-split-into-repositories.md` §3.2; відкладено власником 2026-12-14). Зараз одна база `wonderkids` і один API `pulsar-kids-api` на все.
   - База `pulsar_kids_game` (гра + батьки) і `pulsar_kids_admin`: пошта, посилання, відвідування, відгуки, якість озвучки — `wk_mail_outbox`, `wk_mail_log`, `wk_mail_suppressed`, `wk_digest_base`, `wk_digest_log`, `wk_notice_recipients`, `wk_mail_answers`, `wk_links`, `wk_visits`, `wk_feedback`, `wk_feedback_parts`, `wk_task_quality`.
   - Окремий адмін-бекенд (пошта, `/api/admin/*`) у `pulsar-kids-admin`; пошта читає дані родин через внутрішній API, а не напряму з бази (60+ звернень).
   - Окремий RFC; кожна зміна бази — лише з «так» власника; пам'ять сервера (2 GB) — +1 JVM.
