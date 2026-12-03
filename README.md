# Museum 2046

Museum of humanity's achievements, 2006–2046 — La Nuit de l'Info 2026.

Monorepo managed with **npm workspaces** (Node.js >= 20).

## Layout

```
apps/api          NestJS 10 + Prisma/PostgreSQL (port 3000, prefix /api)
apps/vision       Python FastAPI + CLIP (port 8000, internal only) — later
apps/web          React 18 + Vite (port 5173) — later
packages/shared   Shared TS types + zod schemas — later
packages/content  rooms/exhibits/tours/credits JSON — later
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
```

Start the API in watch mode:

```bash
npm run api:dev
```

- API: http://localhost:3000/api
- Health: http://localhost:3000/api/health
- Swagger: http://localhost:3000/api/docs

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

Deploy order: `npm install` → `npm run db:generate` → `npm run migrate:deploy -w @museum/api` → `npm run api:build` → start with `npm run api:start`.

If a migration ever needs to be rolled back, write a new forward migration
(Prisma has no automatic down migrations). Never run `migrate reset` against
production.

## Environment variables

| Variable             | Required | Purpose                                              |
| -------------------- | -------- | ---------------------------------------------------- |
| `DATABASE_URL`       | yes      | PostgreSQL connection string used by Prisma          |
| `VISION_URL`         | yes      | Internal vision service base URL                     |
| `VISION_INTERNAL_KEY`| yes      | Shared secret between API and vision service         |
| `CORS_ORIGIN`        | yes      | Allowed browser origins (comma-separated, `*` = all) |
| `ANTHROPIC_API_KEY`  | no       | AI guide; fallback answers when empty                |
| `PORT`               | no       | API port (default `3000`)                            |
| `NODE_ENV`           | no       | `development` \| `production` \| `test`              |

Secrets live only in `.env` and are never committed.
