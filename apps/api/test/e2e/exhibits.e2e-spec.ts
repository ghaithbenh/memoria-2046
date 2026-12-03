import type { Exhibit, ExhibitDetail } from '@museum/shared';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { contentExhibits, contentRooms, eraForYear, sortByYearThenTitle } from '../content';
import { ERROR_KEYS, EXHIBIT_DETAIL_KEYS, EXHIBIT_KEYS, ROOM_KEYS } from '../contract-keys';
import { createTestApp } from '../helpers/create-test-app';

function matchesNeedle(exhibit: Exhibit, needle: string): boolean {
  const lower = needle.toLowerCase();

  return (
    exhibit.title.toLowerCase().includes(lower) ||
    exhibit.summary.toLowerCase().includes(lower) ||
    exhibit.tags.some((tag) => tag.toLowerCase().includes(lower))
  );
}

describe('Exhibits API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/exhibits returns every exhibit sorted by year', async () => {
    const response = await request(app.getHttpServer()).get('/api/exhibits').expect(200);
    const exhibits = response.body as Exhibit[];

    expect(exhibits).toHaveLength(contentExhibits.length);
    expect(exhibits.map((exhibit) => exhibit.slug)).toEqual(
      sortByYearThenTitle(contentExhibits).map((exhibit) => exhibit.slug),
    );

    for (const exhibit of exhibits) {
      const expected = contentExhibits.find((item) => item.slug === exhibit.slug);
      expect(expected).toBeDefined();
      expect(exhibit).toMatchObject(expected as NonNullable<typeof expected>);
      expect(exhibit.era).toBe(eraForYear(exhibit.year));
      expect(Object.keys(exhibit).sort()).toEqual([...EXHIBIT_KEYS].sort());
    }
  });

  it('GET /api/exhibits?room= filters by room slug', async () => {
    const room = contentRooms[0];
    const expected = sortByYearThenTitle(
      contentExhibits.filter((exhibit) => exhibit.roomSlug === room.slug),
    );

    const response = await request(app.getHttpServer())
      .get('/api/exhibits')
      .query({ room: room.slug })
      .expect(200);

    const exhibits = response.body as Exhibit[];
    expect(exhibits.map((exhibit) => exhibit.slug)).toEqual(
      expected.map((exhibit) => exhibit.slug),
    );
    expect(exhibits.every((exhibit) => exhibit.roomSlug === room.slug)).toBe(true);
  });

  it.each(['PAST', 'FUTURE'] as const)('GET /api/exhibits?era=%s filters by era', async (era) => {
    const expected = sortByYearThenTitle(
      contentExhibits.filter((exhibit) => eraForYear(exhibit.year) === era),
    );

    const response = await request(app.getHttpServer())
      .get('/api/exhibits')
      .query({ era })
      .expect(200);

    const exhibits = response.body as Exhibit[];
    expect(exhibits.map((exhibit) => exhibit.slug)).toEqual(
      expected.map((exhibit) => exhibit.slug),
    );
    expect(exhibits.every((exhibit) => exhibit.era === era)).toBe(true);
  });

  it('GET /api/exhibits?from=&to= filters inclusively by year', async () => {
    const years = [...new Set(contentExhibits.map((exhibit) => exhibit.year))].sort(
      (a, b) => a - b,
    );
    const from = years[Math.floor(years.length / 3)];
    const to = years[Math.floor((years.length * 2) / 3)];
    const expected = sortByYearThenTitle(
      contentExhibits.filter((exhibit) => exhibit.year >= from && exhibit.year <= to),
    );

    const response = await request(app.getHttpServer())
      .get('/api/exhibits')
      .query({ from, to })
      .expect(200);

    const exhibits = response.body as Exhibit[];
    expect(exhibits.map((exhibit) => exhibit.slug)).toEqual(
      expected.map((exhibit) => exhibit.slug),
    );
    expect(exhibits.every((exhibit) => exhibit.year >= from && exhibit.year <= to)).toBe(true);
  });

  it('GET /api/exhibits?q= searches title, summary and tags case-insensitively', async () => {
    const titleTarget = contentExhibits[0];
    const titleQuery = titleTarget.title.slice(0, 16).toUpperCase();
    const titleResponse = await request(app.getHttpServer())
      .get('/api/exhibits')
      .query({ q: titleQuery })
      .expect(200);
    const titleResults = titleResponse.body as Exhibit[];
    expect(titleResults.map((exhibit) => exhibit.slug)).toContain(titleTarget.slug);
    expect(titleResults.every((exhibit) => matchesNeedle(exhibit, titleQuery))).toBe(true);

    const summaryTarget = contentExhibits.find((exhibit) => exhibit.summary.length >= 24);
    if (!summaryTarget) {
      throw new Error('Placeholder content needs at least one exhibit with a 24-char summary');
    }
    const summaryQuery = summaryTarget.summary.slice(0, 24).toUpperCase();
    const summaryResponse = await request(app.getHttpServer())
      .get('/api/exhibits')
      .query({ q: summaryQuery })
      .expect(200);
    const summaryResults = summaryResponse.body as Exhibit[];
    expect(summaryResults.map((exhibit) => exhibit.slug)).toContain(summaryTarget.slug);
    expect(summaryResults.every((exhibit) => matchesNeedle(exhibit, summaryQuery))).toBe(true);

    const tagTarget = contentExhibits.find((exhibit) => exhibit.tags.length > 0);
    if (!tagTarget) {
      throw new Error('Placeholder content needs at least one tagged exhibit');
    }
    const tagQuery = tagTarget.tags[0].toUpperCase();
    const tagResponse = await request(app.getHttpServer())
      .get('/api/exhibits')
      .query({ q: tagQuery })
      .expect(200);
    const tagResults = tagResponse.body as Exhibit[];
    expect(tagResults.map((exhibit) => exhibit.slug)).toContain(tagTarget.slug);
    expect(tagResults.every((exhibit) => matchesNeedle(exhibit, tagQuery))).toBe(true);
  });

  it('GET /api/exhibits?q= returns an empty list when nothing matches', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/exhibits')
      .query({ q: 'no-exhibit-can-contain-this-string-92741' })
      .expect(200);

    expect(response.body).toEqual([]);
  });

  it('GET /api/exhibits/:slug returns the exhibit with its room and related exhibits', async () => {
    const target = contentExhibits.find((exhibit) =>
      contentExhibits.some(
        (other) =>
          other.slug !== exhibit.slug &&
          (other.roomSlug === exhibit.roomSlug ||
            other.tags.some((tag) => exhibit.tags.includes(tag))),
      ),
    );
    if (!target) {
      throw new Error('Placeholder content needs at least one exhibit with a related exhibit');
    }
    const expectedRoom = contentRooms.find((room) => room.slug === target.roomSlug);
    if (!expectedRoom) {
      throw new Error(`Missing room ${target.roomSlug} in placeholder content`);
    }

    const response = await request(app.getHttpServer())
      .get(`/api/exhibits/${target.slug}`)
      .expect(200);

    const body = response.body as ExhibitDetail;
    expect(Object.keys(body).sort()).toEqual([...EXHIBIT_DETAIL_KEYS].sort());
    expect(body).toMatchObject(target);
    expect(body.room).toMatchObject(expectedRoom);
    expect(Object.keys(body.room).sort()).toEqual([...ROOM_KEYS].sort());

    expect(body.related.length).toBeGreaterThan(0);
    expect(body.related.length).toBeLessThanOrEqual(4);
    for (const related of body.related) {
      expect(related.slug).not.toBe(body.slug);
      expect(Object.keys(related).sort()).toEqual([...EXHIBIT_KEYS].sort());
      const sameRoom = related.roomSlug === body.roomSlug;
      const sharedTag = related.tags.some((tag) => body.tags.includes(tag));
      expect(sameRoom || sharedTag).toBe(true);
    }
    expect(body.related.map((related) => related.year)).toEqual(
      [...body.related.map((related) => related.year)].sort((a, b) => a - b),
    );
  });

  it('GET /api/exhibits/:slug returns 404 with { statusCode, message }', async () => {
    const response = await request(app.getHttpServer()).get('/api/exhibits/nope').expect(404);

    expect(response.body).toEqual({
      statusCode: 404,
      message: 'Exhibit "nope" not found',
    });
    expect(Object.keys(response.body as object).sort()).toEqual([...ERROR_KEYS].sort());
  });

  it.each([
    ['from=1900', 'from'],
    ['from=2047', 'from'],
    ['from=not-a-year', 'from'],
    ['era=TOMORROW', 'era'],
    [`q=${'a'.repeat(101)}`, 'q'],
    ['unknown=1', 'unknown'],
  ])('GET /api/exhibits?%s returns 400 with { statusCode, message }', async (query, field) => {
    const response = await request(app.getHttpServer()).get(`/api/exhibits?${query}`).expect(400);

    const body = response.body as { statusCode: number; message: string };
    expect(Object.keys(body).sort()).toEqual([...ERROR_KEYS].sort());
    expect(body.statusCode).toBe(400);
    expect(typeof body.message).toBe('string');
    expect(body.message.length).toBeGreaterThan(0);
    expect(body.message.toLowerCase()).toContain(field.toLowerCase());
  });
});
