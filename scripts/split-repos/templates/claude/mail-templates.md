# CLAUDE.md — pulsar-kids-mail-templates (`@pulsar/mail-templates`)

The letters of Pulsar Kids, all sent through Brevo: the templates (`email-templates/<lang>/<name>.html` in uk, en, pl; the list `email-templates/templates.json`; the admin preview's example values `email-templates/mocks/`), the information programmes' words (`programmes/`), the letters' pictures (`assets/mail/`, served by the site from `/brand/mail/` — copied there by `WonderKids/scripts/sync.sh brand`) and the scripts that build them and carry them to Brevo. `email-templates/brevo/` is generated — never edit it.

## Commands

```bash
npm test                                      # scripts/*.test.mjs
node --import tsx scripts/brevo-templates.mjs # dry run: what differs from Brevo (the deploy's «Шаблони листів» applies it)
npm run build                                 # email-templates/brevo/ from the sources
npm run icons                                 # the letters' icons (rsvg-convert)
npm run tasks                                 # the letters' task pictures (needs the game running)
```

Brevo's key: `BREVO_API_KEY` in the environment, or the workspace's `.secrets/brevo.env` (`BREVO_ENV_FILE` names another).

## Docs and skills

`docs/architecture/emails.md`, `mail-templates.md`; skill `mail-templates`. Which templates the API names, the programmes' topics and the engagement statuses are checked against the API in `WonderKids/scripts/contracts/`; the API's tests keep a copy of the files they read (`WonderKids/scripts/sync.sh letters`).
