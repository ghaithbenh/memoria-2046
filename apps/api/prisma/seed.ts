import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  exhibitsFileSchema,
  roomsFileSchema,
  toursFileSchema,
  type ExhibitSeed,
  type RoomSeed,
  type TourSeed,
} from '@museum/shared';
import { Era, PrismaClient } from '@prisma/client';
import type { ZodType, ZodTypeDef } from 'zod';

const prisma = new PrismaClient();

// apps/api/prisma -> apps/api -> apps -> repo root, then packages/content.
const CONTENT_DIR = join(__dirname, '..', '..', '..', 'packages', 'content');

/**
 * Read + validate one content file. Failures name the file and the exact
 * field path so P2 can fix the JSON without reading seed code.
 */
function readContentFile<T>(fileName: string, schema: ZodType<T, ZodTypeDef, unknown>): T {
  const filePath = join(CONTENT_DIR, fileName);
  let raw: unknown;

  try {
    raw = JSON.parse(readFileSync(filePath, 'utf8')) as unknown;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Cannot read ${fileName} (${filePath}): ${reason}`);
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid ${fileName}:\n${details}`);
  }

  return parsed.data;
}

/** PAST = year <= 2026, FUTURE = year >= 2027 (see the shared contract). */
function eraForYear(year: number): Era {
  return year <= 2026 ? Era.PAST : Era.FUTURE;
}

async function seedRooms(rooms: RoomSeed[]): Promise<Map<string, string>> {
  const roomIdBySlug = new Map<string, string>();

  for (const room of rooms) {
    const saved = await prisma.room.upsert({
      where: { slug: room.slug },
      update: {
        name: room.name,
        description: room.description,
        color: room.color,
        coverUrl: room.coverUrl,
      },
      create: {
        slug: room.slug,
        name: room.name,
        description: room.description,
        color: room.color,
        coverUrl: room.coverUrl,
      },
    });
    roomIdBySlug.set(saved.slug, saved.id);
  }

  return roomIdBySlug;
}

async function seedExhibits(
  exhibits: ExhibitSeed[],
  roomIdBySlug: Map<string, string>,
): Promise<Map<string, string>> {
  const exhibitIdBySlug = new Map<string, string>();

  for (const exhibit of exhibits) {
    const roomId = roomIdBySlug.get(exhibit.roomSlug);
    if (!roomId) {
      throw new Error(
        `Exhibit "${exhibit.slug}" references unknown roomSlug "${exhibit.roomSlug}"`,
      );
    }

    const data = {
      title: exhibit.title,
      year: exhibit.year,
      era: eraForYear(exhibit.year),
      summary: exhibit.summary,
      story: exhibit.story,
      impact: exhibit.impact,
      imageUrl: exhibit.imageUrl,
      imageAlt: exhibit.imageAlt,
      tags: exhibit.tags,
      roomId,
    };

    const saved = await prisma.exhibit.upsert({
      where: { slug: exhibit.slug },
      update: data,
      create: { slug: exhibit.slug, ...data },
    });
    exhibitIdBySlug.set(saved.slug, saved.id);
  }

  return exhibitIdBySlug;
}

async function seedTours(tours: TourSeed[], exhibitIdBySlug: Map<string, string>): Promise<void> {
  for (const tour of tours) {
    // Resolve every stop before writing: a bad slug must fail loudly with the
    // slug name, not silently drop a stop.
    const stops = tour.stops.map((stop) => {
      const exhibitId = exhibitIdBySlug.get(stop.exhibitSlug);
      if (!exhibitId) {
        throw new Error(
          `Tour "${tour.slug}" stop ${stop.order} references unknown exhibitSlug "${stop.exhibitSlug}"`,
        );
      }

      return {
        order: stop.order,
        narration: stop.narration,
        exhibitId,
      };
    });

    const saved = await prisma.tour.upsert({
      where: { slug: tour.slug },
      update: {
        title: tour.title,
        description: tour.description,
        durationMin: tour.durationMin,
      },
      create: {
        slug: tour.slug,
        title: tour.title,
        description: tour.description,
        durationMin: tour.durationMin,
      },
    });

    // Replace the stops so re-running the seed is idempotent and removed stops disappear.
    await prisma.$transaction([
      prisma.tourStop.deleteMany({ where: { tourId: saved.id } }),
      prisma.tourStop.createMany({
        data: stops.map((stop) => ({ ...stop, tourId: saved.id })),
      }),
    ]);
  }
}

async function main(): Promise<void> {
  const rooms = readContentFile('rooms.json', roomsFileSchema);
  const exhibits = readContentFile('exhibits.json', exhibitsFileSchema);
  const tours = readContentFile('tours.json', toursFileSchema);

  console.log(
    `Seeding ${rooms.length} rooms, ${exhibits.length} exhibits, ${tours.length} tours...`,
  );

  const roomIdBySlug = await seedRooms(rooms);
  const exhibitIdBySlug = await seedExhibits(exhibits, roomIdBySlug);
  await seedTours(tours, exhibitIdBySlug);

  // Retire the original demo tours on databases seeded before the new catalog.
  const currentSlugs = new Set(tours.map((tour) => tour.slug));
  const legacySlugs = ['four-glimpses-of-2046', 'how-we-got-here'];
  await prisma.tour.deleteMany({
    where: { slug: { in: legacySlugs.filter((slug) => !currentSlugs.has(slug)) } },
  });

  console.log('Seed complete.');
}

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
