# Content (packages/content)

Source of truth for museum content, read by `apps/api/prisma/seed.ts`.

Run `pnpm --filter content validate` from the repository root to check the catalog.

## Files

- `rooms.json` — the 6 themed rooms
- `exhibits.json` — every exhibit (past and future)
- `tours.json` — guided tours and their ordered stops

## Shape rules

- No `id`: the database generates it, and the seed upserts by `slug`.
- No `era`: the seed computes it from `year` (`<= 2026` → `PAST`, else `FUTURE`).
- `tags` is optional (defaults to `[]`).
- Each stop has `exhibitSlug` and `narration`. Array position supplies its one-based order.
- Every `roomSlug` and `exhibitSlug` must exist, or the seed fails and names the bad slug.
- Years must be between 2006 and 2046.

Shapes are validated by the zod schemas in `packages/shared/src/index.ts`
(`roomSeedSchema`, `exhibitSeedSchema`, `tourSeedSchema`). Read that file before
editing large amounts of content.

## Images

Exhibit images live at `apps/web/public/exhibits/<slug>.webp` and are referenced
as `/exhibits/<slug>.webp`. Room covers are `/exhibits/room-<slug>.webp`.
