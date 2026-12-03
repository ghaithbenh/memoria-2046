import { z } from 'zod';

// ---------------------------------------------------------------------------
// CONTRACT — shared by apps/web and apps/api.
// Do not rename or reshape anything below without telling P1.
// ---------------------------------------------------------------------------

export type Era = 'PAST' | 'FUTURE'; // PAST = year <= 2026

export interface Room {
  id: string;
  slug: string;
  name: string;
  description: string;
  color: string;
  coverUrl: string;
}

export interface Exhibit {
  id: string;
  slug: string;
  title: string;
  year: number;
  era: Era;
  summary: string;
  story: string;
  impact: string;
  imageUrl: string;
  imageAlt: string;
  tags: string[];
  roomSlug: string;
}

export interface ExhibitDetail extends Exhibit {
  room: Room;
  related: Exhibit[];
}

export interface Tour {
  id: string;
  slug: string;
  title: string;
  description: string;
  durationMin: number;
}

export interface TourStop {
  order: number;
  narration: string;
  exhibit: Exhibit;
}

export interface TourDetail extends Tour {
  stops: TourStop[];
}

export interface ExhibitQuery {
  room?: string;
  era?: Era;
  from?: number;
  to?: number;
  q?: string;
}

export interface GuideAskRequest {
  question: string;
  exhibitSlug?: string;
  lang?: 'fr' | 'en';
}

// Guide SSE events: {"type":"token","text":string} | {"type":"done"} | {"type":"error","message":string}

export interface VisionMatch {
  exhibit: Exhibit;
  score: number;
}

export interface VisionMatchResponse {
  matches: VisionMatch[];
  fallback?: boolean;
}

// ---------------------------------------------------------------------------
// Content schemas — used by apps/api/prisma/seed.ts to validate the JSON files
// in packages/content.
//
// The JSON files do NOT contain `id` (the database generates it) or `era`
// (the seed computes it from `year`). Adding schemas here does not change the
// contract above.
// ---------------------------------------------------------------------------

export const eraSchema = z.enum(['PAST', 'FUTURE']);

export const roomSeedSchema = z.object({
  slug: z.string().min(1, 'slug is required'),
  name: z.string().min(1, 'name is required'),
  description: z.string().min(1, 'description is required'),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'color must be a 6-digit hex color such as #1a2b3c'),
  coverUrl: z.string().min(1, 'coverUrl is required'),
});

export const exhibitSeedSchema = z.object({
  slug: z.string().min(1, 'slug is required'),
  title: z.string().min(1, 'title is required'),
  year: z.number().int().min(2006).max(2046),
  summary: z.string().min(1, 'summary is required'),
  story: z.string().min(1, 'story is required'),
  impact: z.string().min(1, 'impact is required'),
  imageUrl: z.string().min(1, 'imageUrl is required'),
  imageAlt: z.string().min(1, 'imageAlt is required'),
  tags: z.array(z.string().min(1)).default([]),
  roomSlug: z.string().min(1, 'roomSlug is required'),
});

export const tourStopSeedSchema = z.object({
  order: z.number().int().positive(),
  narration: z.string().min(1, 'narration is required'),
  exhibitSlug: z.string().min(1, 'exhibitSlug is required'),
});

export const tourSeedSchema = z
  .object({
    slug: z.string().min(1, 'slug is required'),
    title: z.string().min(1, 'title is required'),
    description: z.string().min(1, 'description is required'),
    durationMin: z.number().int().positive(),
    stops: z
      .array(tourStopSeedSchema.extend({ order: tourStopSeedSchema.shape.order.optional() }))
      .min(1, 'a tour needs at least one stop')
      .transform((stops) => stops.map((stop, index) => ({ ...stop, order: stop.order ?? index + 1 }))),
  })
  .superRefine((tour, ctx) => {
    // A tour cannot have two stops at the same position (DB unique constraint).
    const seen = new Set<number>();
    tour.stops.forEach((stop, index) => {
      if (seen.has(stop.order)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['stops', index, 'order'],
          message: `duplicate stop order ${stop.order}`,
        });
      }
      seen.add(stop.order);
    });
  });

export const roomsFileSchema = z.array(roomSeedSchema).min(1, 'rooms.json must not be empty');
export const exhibitsFileSchema = z.array(exhibitSeedSchema).min(1, 'exhibits.json must not be empty');
export const toursFileSchema = z.array(tourSeedSchema);

export type RoomSeed = z.infer<typeof roomSeedSchema>;
export type ExhibitSeed = z.infer<typeof exhibitSeedSchema>;
export type TourStopSeed = z.infer<typeof tourStopSeedSchema>;
export type TourSeed = z.infer<typeof tourSeedSchema>;
