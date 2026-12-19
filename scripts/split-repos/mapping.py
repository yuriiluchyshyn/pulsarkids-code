"""Which paths of pulsar-kids go to which new repository (RFC-002).

Each entry is `source_prefix` or `(source_prefix, target_prefix)`. A prefix ending
in `/` is a folder. Historic names (site/, src/, backend/, templates/) are listed
too, so `git filter-repo` keeps the history from before the folders were renamed.
A path not listed anywhere is left out of every new repository (and reported by
`split.py --check`).
"""

CG = 'docs/architecture/code-guide/'
AR = 'docs/architecture/'
SF = 'docs/specs/features/'
TC = 'docs/test-cases/'
SK = '.claude/skills/'


def same(*paths):
    return [(p, p) for p in paths]


REPOS = {
    # ------------------------------------------------------------------ ui
    'pulsar-kids-ui': [
        ('pulsar-kids-ui/', ''),
        ('packages/', 'packages/'),
        # the shared front-end core (game + cabinet + admin) is added by split.py from shared.txt
        *same(AR + 'browser-cache.md', AR + 'game-code-implementation/browser-support.md',
              CG + 'themes.md', CG + 'themes-reshape-ui.md'),
        (SK + 'pulsar-ui-rules/', SK + 'pulsar-ui-rules/'),
    ],
    # ------------------------------------------------------------------ web
    'pulsar-kids-web': [
        ('website/', ''), ('site/', ''), ('landing.html', 'legacy/landing.html'),
        *same(CG + 'public-site.md', CG + 'seo.md', CG + 'game-pages.md',
              AR + 'website-code-implementation/', TC + 'site/'),
    ],
    # ------------------------------------------------------------------ game
    'pulsar-kids-game': [
        ('game/', ''),
        # before 2026-10-09 the game was the repository's root
        ('src/', 'src/'), ('public/', 'public/'), ('index.html', 'index.html'),
        ('vite.config.ts', 'vite.config.ts'), ('seo-plugin.ts', 'seo-plugin.ts'),
        *same('docs/games/',
              *(CG + f for f in ['source-layout.md', 'micro-kernel-plugins.md', 'engine-and-presentation.md',
                                 'childs-world.md', 'languages-and-texts.md', 'games-own-words.md', 'voice.md',
                                 'game-portals.md', 'printables.md', 'quick-access.md', 'story-generators.md',
                                 'language-galaxy.md', 'my-world.md', 'game-rules.md', 'content-rules.md',
                                 'trial-game.md']),
              *(AR + 'game-code-implementation/' + f for f in ['game-architecture.md', 'game-authoring-guide.md',
                                                               'journal-games.md', 'level-design.md',
                                                               'world-roadmap.md']),
              *(AR + f for f in ['checkpoint-review-levels.md', 'child-avatar.md', 'child-country-game-filtering.md',
                                 'child-country.md', 'game-screen.md', 'globe.md', 'history-interactive-boards.md',
                                 'hub-scene.md', 'path-length.md', 'portals.md', 'progress-and-rewards.md',
                                 'speech-reading.md', 'star-path.md', 'timeline.md', 'voice-ui.md']),
              TC + 'games/', TC + 'platform/', SF + 'games/',
              *(SF + f for f in ['hub-orbit.feature', 'one-game-session.feature', 'mistake-analytics.feature']),
              'docs/future/games/',
              *(SK + s + '/' for s in ['game-implementation', 'game-task-pack', 'card-art', 'pulsar-voice',
                                       'add-language']),
              'scripts/card-art/', 'scripts/update-catalog.sh', 'scripts/brand-icons.mjs'),
    ],
    # ------------------------------------------------------------------ api
    'pulsar-kids-api': [
        # the Java API (Spring Boot, Maven) at the repository's root; it serves the game, the cabinet, the site and the
        # admin panel while the database is one (RFC-002)
        ('api/', ''), ('backend/', 'legacy/'),
        *same(CG + 'api.md', AR + 'api-code-implementation/', TC + 'api/'),
    ],
    # ------------------------------------------------------------------ parent
    'pulsar-kids-parent': [
        # the parents' cabinet at the repository's root
        ('game/src/pages/parent/', 'src/pages/parent/'),
        ('game/src/components/parent/', 'src/components/parent/'),
        ('src/pages/parent/', 'src/pages/parent/'),
        ('src/components/parent/', 'src/components/parent/'),
        # the parents' sign-in (the child's own stays in the game)
        *[(base + 'pages/auth/' + f, 'src/pages/auth/' + f)
          for base in ('game/src/', 'src/') for f in ('LoginPage.tsx', 'Auth0Login.tsx', 'PromoBanner.tsx')],
        # what only the cabinet uses of the game's old code (single-use.txt) is added by split.py
        *same(*(CG + f for f in ['state.md', 'sync-and-auth.md', 'accounts.md', 'account-sources.md',
                                 'pricing-and-stripe.md', 'availability.md', 'screen-time.md']),
              *(AR + f for f in ['account-erasure.md', 'demo-access.md', 'plans.md', 'promo-codes.md',
                                 'referrals.md']),
              AR + 'game-code-implementation/cabinet-ui.md',
              *(TC + 'parents/' + f for f in ['account-erasure.md', 'ad-click-attribution.md', 'billing.md',
                                              'cabinet.md', 'funnel-events.md', 'login-language.md',
                                              'parent-login.md', 'plans.md', 'printables.md', 'promo-codes.md']),
              *(SF + f for f in ['ad-click-attribution.feature', 'child-pin.feature', 'email-demo-access.feature',
                                 'first-child-wizard.feature', 'founders.feature', 'four-plans.feature',
                                 'funnel-events.feature', 'locked-games.feature', 'plan-change.feature',
                                 'plan-offer.feature', 'promo-codes.feature', 'subscription-cancel.feature',
                                 'subscription-withdrawal.feature', 'trial-after-signup.feature']),
              SK + 'stripe-changes/',
              'scripts/stripe-four-plans.mjs', 'scripts/stripe-promote.mjs', 'scripts/stripe-setup.mjs',
              'scripts/dev-billing.sh', 'scripts/auth0/'),
    ],
    # ------------------------------------------------------------------ admin
    'pulsar-kids-admin': [
        # The admin's API is part of pulsar-kids-api while the database is shared (RFC-002, 2026-12-14).
        ('pulsar-kids-mail-templates/', 'mail-templates/'), ('templates/', 'mail-templates/legacy/'),
        ('game/src/pages/admin/', 'web/src/pages/admin/'), ('src/pages/admin/', 'web/src/pages/admin/'),
        *same(*(CG + f for f in ['admin-area.md', 'site-letters.md']),
              *(AR + f for f in ['emails.md', 'mail-templates.md', 'showcase-themes-and-offers.md']),
              *(TC + 'parents/' + f for f in ['discover-programme.md', 'engagement-letters.md', 'info-programmes.md',
                                              'mail.md', 'plan-rhythm-programme.md', 'showcase-offers.md']),
              *(SF + f for f in ['activation-letters.feature', 'admin-gift.feature', 'admin-mail-templates.feature',
                                 'admin-mail-timeline.feature', 'admin-mailings.feature', 'brevo-letters.feature',
                                 'discover-programme.feature', 'engagement-letters.feature',
                                 'inactive-accounts.feature', 'info-programmes.feature', 'legal-notices.feature',
                                 'mail-subscriptions-brevo.feature', 'plan-rhythm-programme.feature',
                                 'plan-welcome-letter.feature', 'plans-configurator.feature',
                                 'showcase-offers.feature', 'weekly-digest.feature']),
              SK + 'mail-templates/', SK + 'showcase-campaigns/',
              *('scripts/' + f for f in ['brevo-campaign.mjs', 'brevo-templates.mjs', 'brevo-templates.test.mjs',
                                         'brevo-workflow.mjs', 'brevo-workflow.test.mjs', 'engagement-templates.mjs',
                                         'programme-templates.mjs', 'service-templates.mjs', 'mail-icons.mjs',
                                         'mail-layout.mjs', 'mail-tasks.mjs'])),
    ],
    # ------------------------------------------------------------------ platform
    'pulsar-kids-platform': [
        *same('docs/README.md', 'docs/product/', 'docs/legal/', 'docs/rfc/', 'docs/env-aws-prod/',
              'docs/testing/', 'docs/inbox/', 'docs/archive/', 'docs/specs/README.md', TC + 'README.md',
              'docs/future/README.md', 'docs/future/to_do.md', 'docs/future/architecture/',
              'docs/future/product/',
              *(AR + f for f in ['README.md', 'backups.md', 'docs-sync.md', 'environment.md', 'infrastructure.md',
                                 'modules.md', 'versions.md']),
              *(CG + f for f in ['workspace-commands-hosting.md', 'conventions.md', 'analytics.md', 'legal.md']),
              *(SK + s + '/' for s in ['architecture-docs', 'inbox-processor', 'qa-handoff', 'qa-run-tests',
                                       'qa-ui-layout']),
              'scripts/', 'infra/', 'tests/', '.github/', '.devcontainer/', 'docker-compose.yml',
              '.claude-engine/', 'CLAUDE.md', 'README.md', 'TODO.md', '.gitignore', '.npmrc',
              '.claude/skills-gemini-notebook.changelog.md','.claude/skills-gemini-notebook.md','.claude/skills-gemini-notebook_2.md','docs/docs-gemini-notebook.changelog.md','docs/docs-gemini-notebook.md','docs/docs-gemini-notebook_2.md','docs/docs-gemini-notebook_3.md','docs/skill-gemini-notebook.changelog.md','docs/skill-gemini-notebook.md'),
    ],
}

# scripts/ goes to the platform except the files listed under another repository.
PLATFORM_EXCLUDES_FROM_OTHERS = True
