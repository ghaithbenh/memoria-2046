import type { Prisma } from '@prisma/client';
import { ExhibitDto } from '../dto/catalog.dto';

// Prisma row with its room, needed to expose roomSlug instead of roomId.
export type ExhibitWithRoom = Prisma.ExhibitGetPayload<{ include: { room: true } }>;

export function toExhibitDto(exhibit: ExhibitWithRoom): ExhibitDto {
  return {
    id: exhibit.id,
    slug: exhibit.slug,
    title: exhibit.title,
    year: exhibit.year,
    era: exhibit.era,
    summary: exhibit.summary,
    story: exhibit.story,
    impact: exhibit.impact,
    imageUrl: exhibit.imageUrl,
    imageAlt: exhibit.imageAlt,
    tags: exhibit.tags,
    roomSlug: exhibit.room.slug,
  };
}
