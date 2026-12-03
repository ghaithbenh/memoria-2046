import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { Cache } from 'cache-manager';
import type { ExhibitDto, ExhibitDetailDto } from '../common/dto/catalog.dto';
import { toExhibitDto, type ExhibitWithRoom } from '../common/mappers/exhibit.mapper';
import { toRoomDto } from '../common/mappers/room.mapper';
import { PrismaService } from '../prisma/prisma.service';
import type { ExhibitQueryDto } from './dto/exhibit-query.dto';

const FOR_GUIDE_CACHE_KEY = 'exhibits:for-guide';
const FOR_GUIDE_TTL_MS = 60_000;

@Injectable()
export class ExhibitsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  async findAll(query: ExhibitQueryDto = {}): Promise<ExhibitDto[]> {
    const where: Prisma.ExhibitWhereInput = {};

    if (query.room) {
      where.room = { slug: query.room };
    }
    if (query.era) {
      where.era = query.era;
    }
    if (query.from !== undefined || query.to !== undefined) {
      where.year = {
        ...(query.from !== undefined ? { gte: query.from } : {}),
        ...(query.to !== undefined ? { lte: query.to } : {}),
      };
    }

    let rows = await this.prisma.exhibit.findMany({
      where,
      include: { room: true },
      orderBy: [{ year: 'asc' }, { title: 'asc' }],
    });

    if (query.q) {
      // Prisma cannot do a case-insensitive `has` on a text[] in PostgreSQL,
      // so tags are matched in memory. The catalogue is small and fixed.
      const needle = query.q.toLowerCase();
      rows = rows.filter(
        (exhibit) =>
          exhibit.title.toLowerCase().includes(needle) ||
          exhibit.summary.toLowerCase().includes(needle) ||
          exhibit.tags.some((tag) => tag.toLowerCase().includes(needle)),
      );
    }

    return rows.map(toExhibitDto);
  }

  async findOne(slug: string): Promise<ExhibitDetailDto> {
    const exhibit = await this.prisma.exhibit.findUnique({
      where: { slug },
      include: { room: true },
    });

    if (!exhibit) {
      throw new NotFoundException(`Exhibit "${slug}" not found`);
    }

    // Related = same room point or at least one shared tag.
    const relatedConditions: Prisma.ExhibitWhereInput[] = [{ roomId: exhibit.roomId }];
    if (exhibit.tags.length > 0) {
      relatedConditions.push({ tags: { hasSome: exhibit.tags } });
    }

    const related = await this.prisma.exhibit.findMany({
      where: {
        slug: { not: slug },
        OR: relatedConditions,
      },
      include: { room: true },
      orderBy: [{ year: 'asc' }, { title: 'asc' }],
      take: 4,
    });

    return {
      ...toExhibitDto(exhibit),
      room: toRoomDto(exhibit.room),
      related: related.map(toExhibitDto),
    };
  }

  /**
   * Full catalogue for the AI guide (P4). Cached manually because it is called
   * from the guide service, not through the HTTP cache interceptor.
   */
  async findAllForGuide(): Promise<ExhibitDto[]> {
    const cached = await this.cache.get<ExhibitDto[]>(FOR_GUIDE_CACHE_KEY);
    if (cached) {
      return cached;
    }

    const exhibits = await this.findAll();
    await this.cache.set(FOR_GUIDE_CACHE_KEY, exhibits, FOR_GUIDE_TTL_MS);

    return exhibits;
  }

  /**
   * Look up exhibits by slug (P7 vision matches), keeping the caller's order
   * so relevance rankings survive the round trip. Unknown slugs are skipped.
   */
  async findBySlugs(slugs: string[]): Promise<ExhibitDto[]> {
    const uniqueSlugs = [...new Set(slugs)];
    if (uniqueSlugs.length === 0) {
      return [];
    }

    const rows = await this.prisma.exhibit.findMany({
      where: { slug: { in: uniqueSlugs } },
      include: { room: true },
    });

    const rowBySlug = new Map<string, ExhibitWithRoom>(rows.map((row) => [row.slug, row]));

    return uniqueSlugs
      .map((slug) => rowBySlug.get(slug))
      .filter((row): row is ExhibitWithRoom => row !== undefined)
      .map(toExhibitDto);
  }
}
