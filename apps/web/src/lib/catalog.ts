/**
 * Build-time read of the curated seed catalogue in `packages/content`.
 *
 * The landing and About pages are editorial, so they can use the canonical
 * seed files directly and stay instant even when the API is offline. Catalogue
 * pages still go through the API and the TanStack Query hooks.
 */
import type { Exhibit, ExhibitSeed, Room, RoomSeed } from '@museum/shared';

import creditsJson from '../../../../packages/content/credits.json';
import exhibitsJson from '../../../../packages/content/exhibits.json';
import roomsJson from '../../../../packages/content/rooms.json';

export interface Credit {
  slug: string;
  source: string;
  creator?: string;
  license?: string;
  fileUrl?: string;
  promptUrl?: string;
}

const roomSeeds = roomsJson as unknown as RoomSeed[];
const exhibitSeeds = exhibitsJson as unknown as ExhibitSeed[];

/** Mirrors the API mapper: seed rows have no id and derive PAST/FUTURE from year. */
export const SEED_ROOMS: Room[] = roomSeeds.map((room) => ({
  ...room,
  id: room.slug,
}));

export const SEED_EXHIBITS: Exhibit[] = exhibitSeeds.map((exhibit) => ({
  ...exhibit,
  id: exhibit.slug,
  era: exhibit.year <= 2026 ? 'PAST' : 'FUTURE',
}));

export const CREDITS = creditsJson as unknown as Credit[];

export const SEED_ROOM_BY_SLUG = new Map(SEED_ROOMS.map((room) => [room.slug, room]));
export const SEED_EXHIBIT_BY_SLUG = new Map(
  SEED_EXHIBITS.map((exhibit) => [exhibit.slug, exhibit]),
);

export const FEATURED_EXHIBIT_SLUGS = [
  'paris-agreement-2015',
  'rubin-first-look-2025',
  'touch-cup-2040',
] as const;

export const FEATURED_EXHIBITS = FEATURED_EXHIBIT_SLUGS.map((slug) =>
  SEED_EXHIBIT_BY_SLUG.get(slug),
).filter((exhibit): exhibit is Exhibit => Boolean(exhibit));

export function exhibitCountForRoom(slug: string): number {
  return SEED_EXHIBITS.filter((exhibit) => exhibit.roomSlug === slug).length;
}
