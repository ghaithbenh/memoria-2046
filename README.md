# Museum 2046

Museum of humanity's achievements, 2006–2046 — La Nuit de l'Info 2026.

Monorepo managed with **npm workspaces** (Node.js >= 20).

## Layout

```
apps/api          NestJS 10 + Prisma/PostgreSQL (port 3000, prefix /api)
apps/vision       Python FastAPI + CLIP (port 8000, internal only) — later
apps/web          React 18 + Vite + Tailwind/shadcn (port 5173)
packages/shared   Contract types + zod schemas (built to dist)
packages/content  rooms/exhibits/tours JSON, seeded into PostgreSQL
```

## Setup

Prerequisites: Node.js 20+, PostgreSQL 14+.

```bash
npm install
```

Create your env file (PowerShell):

```powershell
Copy-Item .env.example .env
```

On macOS/Linux: `cp .env.example .env`. Fill in `DATABASE_URL` at minimum.

Quick local PostgreSQL with Docker (optional):

```bash
docker run --name museum-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=museum2046 -p 5432:5432 -d postgres:16
```

Generate the Prisma client and apply migrations:

```bash
npm run db:generate
npm run migrate:deploy -w @museum/api
npm run seed
```

Start the API in watch mode:

```bash
npm run api:dev
```

- API: http://localhost:3000/api
- Health: http://localhost:3000/api/health
- Swagger: http://localhost:3000/api/docs

## Read API

All routes return the shared contract types (`packages/shared`) and are cached
for 60 seconds.

| Route                     | Returns                                                   |
| ------------------------- | --------------------------------------------------------- |
| `GET /api/rooms`          | `Room[]`, sorted by name                                  |
| `GET /api/rooms/:slug`    | `Room & { exhibits: Exhibit[] }`, exhibits sorted by year |
| `GET /api/exhibits`       | `Exhibit[]`, sorted by year; filters below                |
| `GET /api/exhibits/:slug` | `ExhibitDetail` (room + up to 4 related exhibits)         |
| `GET /api/tours`          | `Tour[]`, sorted by title                                 |
| `GET /api/tours/:slug`    | `TourDetail` with stops in order                          |
| `GET /api/health`         | Terminus health check                                     |

`GET /api/exhibits` query parameters: `room` (slug), `era` (`PAST`/`FUTURE`),
`from`/`to` (integers 2006–2046), `q` (max 100 chars; searches title, summary
and tags, case-insensitive).

Unknown slugs return 404 and every error has the shape
`{ statusCode: number, message: string }`.

`ExhibitsService` exposes `findAllForGuide()` (cached catalogue for P4) and
`findBySlugs(slugs)` (ordered lookup for P7).

## Web app

`apps/web` is the React 18 + Vite client (Tailwind CSS + shadcn/ui). It uses the
shared contract types and a typed API client.

```bash
npm run web:dev        # http://localhost:5173
npm run web:build      # typecheck + production bundle
npm run web:typecheck
```

Copy `apps/web/.env.example` to `apps/web/.env.local` and set `VITE_API_URL`
(defaults to `http://localhost:3000/api`). Set `VITE_SITE_URL` to the public
origin in production (canonical and social URLs); leave it empty locally to use
the current origin. The API CORS default already allows
`http://localhost:5173`.

Routes are lazy-loaded: `/`, `/timeline`, `/rooms/:slug`, `/exhibits/:slug`,
`/tours`, `/tours/:slug`, `/search`, `/scan`, `/collection`, `/about` and `*`
(404). TanStack Query hooks live in `apps/web/src/lib/hooks.ts`
(`useRooms`, `useRoom`, `useExhibits`, `useExhibit`, `useTours`, `useTour`).

Design tokens are declared in `apps/web/src/styles/tokens.css` and mapped in
`apps/web/tailwind.config.ts` (direction: _Nocturne Vault_). Light values live
on `:root`, dark values on `.dark`; the header toggle defaults to the system
setting, persists in `localStorage` (`museum:theme`) and is applied by an inline
script before first paint to avoid a flash.

Shared building blocks live in `apps/web/src/components` and are re-exported
from `@/components`:

```ts
import {
  Container,
  Section,
  PageHeader,
  ExhibitCard,
  RoomCard,
  EraBadge,
  EmptyState,
  ErrorState,
} from '@/components';
```

`ExhibitCard` takes `roomColor`/`roomName`; `EraBadge` always spells out
`PAST`/`FUTURE`. Skeletons for cards and detail pages, `VisuallyHidden`,
`PageTransition` and `ThemeToggle` are exported there too. Framer Motion powers
page transitions and card hover, and both are disabled under
`prefers-reduced-motion` or the accessibility menu toggle.

In development, `/dev/components` renders every shared component in both themes.
The route is stripped from the production bundle.

### Landing, About and SEO

The landing page (`/`) is editorial and reads the canonical seed JSON from
`packages/content` at build time through `src/lib/catalog.ts`, so it renders
instantly and still works while the API is offline. It includes the full-height
hero and its animated time-travel dial, the six rooms, three featured exhibits
and the "how to visit" strip. `/about` covers the concept, the seven roles
(translated in the locale files), the stack, `credits.json` and the accessibility statement.
Unknown routes render the 404 room with links back to the collection.

Every page mounts the shared `<Seo>` component (`src/components/seo.tsx`) with
its own title, description, canonical URL, Open Graph/Twitter tags and robots
directive; the 404 and the component gallery are `noindex`. Set
`VITE_SITE_URL` to the public origin in production so canonical and social URLs
are absolute. The 1200×630 card lives at `public/og/museum-2046.png`; the
favicons, web manifest and `robots.txt` sit next to it in `public/`. Regenerate
the PNG set after changing the artwork:

```powershell
powershell -ExecutionPolicy Bypass -File apps/web/scripts/generate-brand-assets.ps1
```

Lighthouse reports 100 for SEO and Best Practices on the landing page.

### Languages and accessibility

The interface ships in French (default) and English. Strings live in
`apps/web/src/locales/fr.json` and `en.json`; `src/i18n/index.ts` initialises
`react-i18next`, keeps `<html lang>` in sync and stores the choice in
`localStorage` (`museum:language`). The header language button switches locale;
the mobile menu exposes the full FR/EN choice.

The accessibility button opens a keyboard-accessible dialog with five
preferences persisted under `museum:text-size`, `museum:high-contrast`,
`museum:dyslexic-font`, `museum:reduce-motion` and `museum:underline-links`.
They are applied as classes/attributes on `<html>` by
`src/app/accessibility-provider.tsx` and by the inline bootstrap script in
`index.html`, so they survive reloads and take effect before first paint.
Atkinson Hyperlegible is loaded for the dyslexia-friendly option. Every
control keeps a visible focus ring and a 44 px minimum touch target.

## DocAgent (document assistant)

`/atelier` is DocAgent, the curator's workshop: five agents (Analyst, Corrector, Checker, Archivist, Synthesis) plus a chat Editor analyse, correct, check and restructure a draft exhibit sheet. Every change is previewed before it is accepted, and the sheet exports as Markdown, text or museum JSON. It runs on Gemini (`gemini-3.8-flash` by default, structured JSON output) when `GEMINI_API_KEY` is set and on deterministic rules otherwise. Architecture, agents and API: [docs/DOCAGENT.md](docs/DOCAGENT.md).

## API hardening

- **Request logs** — one line per request (`method path status duration size
request=<id>`). Query strings, headers, cookies and bodies (including
  uploads) are never logged, so secrets and image bytes stay out of the logs.
  Every response carries `X-Request-Id`.
- **Compression** — gzip/brotli when the client asks for it. Server-Sent Events
  (`text/event-stream`, used by the streaming guide) are excluded so tokens are
  never buffered.
- **Caching** — successful GETs send `Cache-Control: public, max-age=60,
stale-while-revalidate=30` and a strong `ETag`, so conditional requests get a
  `304`. `/api/health`, errors and non-GET requests are `no-store`.
- **Body limits** — JSON/form bodies up to 1 MB, a hard 9 MB ceiling before any
  parser runs, and `VISION_UPLOAD_LIMITS` (8 MB, one file) for the future
  vision upload route. An oversized body returns `413` with the usual error
  shape.
- **Rate limits** (per IP, per route) — `100/min` by default, `10/min` for
  `/api/guide/*`, `20/min` for `/api/vision/*`. Limits are applied by path so
  P4 and P7 get them without extra decorators; blocked requests return `429`
  and `Retry-After`.
- **Health** — `GET /api/health` reports `database`, `vision` and `llm`.
  Vision is probed with a 1.5 s timeout and degrades to `mode: "fallback"`
  instead of failing the API; the LLM check only reports whether an API key is
  configured (no paid probe).

## Tests

```bash
npm run api:test:unit          # fast mapper tests, no database
npm run api:test:e2e           # migrate + seed a test DB, then e2e
npm run api:test               # unit, then e2e
```

E2E tests read the same `packages/content/*.json` files as the seed, so they
keep working when P2 replaces the placeholder content.

The e2e command refuses to run unless the database name contains `test`
(for example `museum2046_test`), then applies migrations and runs the seed
against it. If `DATABASE_URL` is not set, it defaults to:

```text
postgresql://postgres:postgres@localhost:5432/museum2046_test?schema=public
```

CI (`.github/workflows/ci.yml`) starts a PostgreSQL 16 service container and
runs lint, build, unit tests and e2e tests on every push and pull request.

## Database migrations

Run these from the repo root. Prefix with `-w @museum/api` so npm executes them
in `apps/api` (where `prisma/schema.prisma` lives).

### Local / development

After editing `apps/api/prisma/schema.prisma`, create and apply a migration:

```bash
npm run migrate:dev -w @museum/api -- --name <migration_name>
```

Example: `npm run migrate:dev -w @museum/api -- --name add-visits`

Also available:

```bash
npm run migrate:status -w @museum/api   # what is applied / pending
npm run db:studio -w @museum/api        # visual data browser
npm run db:generate -w @museum/api      # regenerate the Prisma client
```

`prisma migrate dev` is **development only** (it can reset the database).

### Production / CI

Apply the committed migrations without prompting and without resetting data:

```bash
npm run migrate:deploy -w @museum/api
```

Equivalent, from `apps/api`:

```bash
npx prisma migrate deploy
```

Deploy order: `npm install` → `npm run db:generate` → `npm run migrate:deploy -w @museum/api` → `npm run seed` → `npm run api:build` → start with `npm run api:start`.

> **Docker entrypoint:** call the seed **after** `prisma migrate deploy` and
> **before** starting the API. The seed is idempotent, so running it on every
> container start is safe:
>
> ```bash
> npm run migrate:deploy -w @museum/api && npm run seed -w @museum/api && npm run api:start
> ```

If a migration ever needs to be rolled back, write a new forward migration
(Prisma has no automatic down migrations). Never run `migrate reset` against
production.

## Content seed

```bash
npm run seed                          # from the repo root
npm run seed -w @museum/api           # equivalent
```

The seed (`apps/api/prisma/seed.ts`):

1. reads `packages/content/rooms.json`, `exhibits.json` and `tours.json`;
2. validates them with the zod schemas in `packages/shared` (fails with the
   exact file and field path when content is malformed);
3. computes `era` from `year` (`<= 2026` → `PAST`, otherwise `FUTURE`);
4. upserts rooms, exhibits and tours **by slug**, so it can run many times;
5. resolves tour stops by `exhibitSlug` and fails loudly, naming the bad slug,
   if an exhibit or room is missing.

It builds `@museum/shared` first (`preseed`), so a fresh clone only needs
`npm install` and a `DATABASE_URL`. The JSON files are placeholders until P2
publishes the real content; see `packages/content/README.md` for the shape.

## Environment variables

| Variable              | Required | Purpose                                                                          |
| --------------------- | -------- | -------------------------------------------------------------------------------- |
| `DATABASE_URL`        | yes      | PostgreSQL connection string used by Prisma                                      |
| `VISION_URL`          | yes      | Internal vision service base URL                                                 |
| `VISION_INTERNAL_KEY` | yes      | Shared secret between API and vision service                                     |
| `CORS_ORIGIN`         | yes      | Allowed browser origins (comma-separated, `*` = all)                             |
| `ANTHROPIC_API_KEY`   | no       | AI guide; fallback answers when empty                                            |
| `GEMINI_API_KEY`      | no       | DocAgent (`/atelier`) agents; rules mode when empty                              |
| `GEMINI_MODEL`        | no       | DocAgent model, default `gemini-3.8-flash`                                       |
| `PORT`                | no       | API port (default `3000`)                                                        |
| `NODE_ENV`            | no       | `development` \| `production` \| `test`                                          |
| `VITE_API_URL`        | no       | Web app API base URL (default `http://localhost:3000/api`)                       |
| `VITE_SITE_URL`       | no       | Public web origin for canonical and Open Graph URLs (defaults to current origin) |

Secrets live only in `.env` and are never committed.
