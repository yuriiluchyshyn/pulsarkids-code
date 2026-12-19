# CLAUDE.md — pulsar-kids-api (the API)

Java 21, Spring Boot, Spring Data JPA + Hibernate, PostgreSQL, Maven; `api.pulsarkids.com`. One service for the game, the cabinet, the site and the admin panel while the database is one (RFC-002: splitting the database and an admin service of its own are in pulsar-kids-platform `TODO.md`).

## Commands

```bash
mvn test                                   # ApiTest, the @api business specs (Cucumber), ArchUnit, the contract snapshot
mvn -Dtest=SomeTest test                   # one class
mvn -DskipTests package                    # target/pulsar-api.jar
```

The business specs live with the part they describe (game, parent, admin `docs/specs/features`); the tests read their copy in `src/test/resources/specs/<part>/`, and the letters they check in `src/test/resources/mail-templates/` (both refreshed by `WonderKids/scripts/sync.sh`, checked by `scripts/contracts/`). `content/games.json`, `talk.tsv`, `facts.tsv` are written by the game (`sync.sh content`). A developer's `.env.local` is read from here; the local database: `docker compose up -d db`. `scripts/dev-billing.sh` — Stripe's sandbox on this machine; `scripts/dev-prod.sh` — this API on production's database (real data!).

## Rules (full text `docs/architecture/code-guide/api.md`)

- Layers → domains; cross-cutting concerns as aspects; Lombok; enums (`Lang`, `Currency`…) instead of string literals.
- Texts in `src/main/resources/messages/<bundle>_*.properties`, in uk, en and pl.
- A country only from `common/geo/GeoIp`, never a client header.
- **No schema or data change without the owner's yes.**
