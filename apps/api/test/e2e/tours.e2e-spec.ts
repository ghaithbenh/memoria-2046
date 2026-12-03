import type { Tour, TourDetail } from '@museum/shared';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { contentExhibits, contentTours } from '../content';
import {
  ERROR_KEYS,
  EXHIBIT_KEYS,
  TOUR_DETAIL_KEYS,
  TOUR_KEYS,
  TOUR_STOP_KEYS,
} from '../contract-keys';
import { createTestApp } from '../helpers/create-test-app';

describe('Tours API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/tours returns every tour sorted by title', async () => {
    const response = await request(app.getHttpServer()).get('/api/tours').expect(200);
    const tours = response.body as Tour[];

    expect(tours).toHaveLength(contentTours.length);
    expect(tours.map((tour) => tour.title)).toEqual(
      [...tours.map((tour) => tour.title)].sort((a, b) => a.localeCompare(b, 'en')),
    );

    for (const tour of tours) {
      const expected = contentTours.find((item) => item.slug === tour.slug);
      if (!expected) {
        throw new Error(`Tour ${tour.slug} is missing from packages/content/tours.json`);
      }
      expect(tour).toMatchObject({
        slug: expected.slug,
        title: expected.title,
        description: expected.description,
        durationMin: expected.durationMin,
      });
      expect(Object.keys(tour).sort()).toEqual([...TOUR_KEYS].sort());
    }
  });

  it('GET /api/tours/:slug returns stops in order with their exhibits', async () => {
    for (const tour of contentTours) {
      const expectedStops = [...tour.stops].sort((a, b) => a.order - b.order);

      const response = await request(app.getHttpServer())
        .get(`/api/tours/${tour.slug}`)
        .expect(200);

      const body = response.body as TourDetail;
      expect(Object.keys(body).sort()).toEqual([...TOUR_DETAIL_KEYS].sort());
      expect(body).toMatchObject({
        slug: tour.slug,
        title: tour.title,
        description: tour.description,
        durationMin: tour.durationMin,
      });
      expect(body.stops.map((stop) => stop.order)).toEqual(expectedStops.map((stop) => stop.order));
      expect(body.stops.map((stop) => stop.exhibit.slug)).toEqual(
        expectedStops.map((stop) => stop.exhibitSlug),
      );

      for (const stop of body.stops) {
        const expectedExhibit = contentExhibits.find(
          (exhibit) => exhibit.slug === stop.exhibit.slug,
        );
        expect(expectedExhibit).toBeDefined();
        expect(stop.exhibit).toMatchObject(expectedExhibit as NonNullable<typeof expectedExhibit>);
        expect(Object.keys(stop).sort()).toEqual([...TOUR_STOP_KEYS].sort());
        expect(Object.keys(stop.exhibit).sort()).toEqual([...EXHIBIT_KEYS].sort());
      }
    }
  });

  it('GET /api/tours/:slug returns 404 with { statusCode, message }', async () => {
    const response = await request(app.getHttpServer()).get('/api/tours/nope').expect(404);

    expect(response.body).toEqual({
      statusCode: 404,
      message: 'Tour "nope" not found',
    });
    expect(Object.keys(response.body as object).sort()).toEqual([...ERROR_KEYS].sort());
  });
});
