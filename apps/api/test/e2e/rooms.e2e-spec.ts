import type { Exhibit, Room } from '@museum/shared';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { contentExhibits, contentRooms, sortByYearThenTitle } from '../content';
import { ERROR_KEYS, EXHIBIT_KEYS, ROOM_KEYS } from '../contract-keys';
import { createTestApp } from '../helpers/create-test-app';

describe('Rooms API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/rooms returns every room sorted by name', async () => {
    const response = await request(app.getHttpServer()).get('/api/rooms').expect(200);
    const rooms = response.body as Room[];

    expect(rooms).toHaveLength(contentRooms.length);
    expect(rooms.map((room) => room.name)).toEqual(
      [...rooms.map((room) => room.name)].sort((a, b) => a.localeCompare(b, 'en')),
    );

    for (const room of rooms) {
      const expected = contentRooms.find((item) => item.slug === room.slug);
      expect(expected).toBeDefined();
      expect(room).toMatchObject(expected as NonNullable<typeof expected>);
      expect(Object.keys(room).sort()).toEqual([...ROOM_KEYS].sort());
    }
  });

  it('GET /api/rooms/:slug returns the room and its exhibits sorted by year', async () => {
    const expectedRoom = contentRooms[0];
    const expectedExhibits = sortByYearThenTitle(
      contentExhibits.filter((exhibit) => exhibit.roomSlug === expectedRoom.slug),
    );

    const response = await request(app.getHttpServer())
      .get(`/api/rooms/${expectedRoom.slug}`)
      .expect(200);

    const body = response.body as Room & { exhibits: Exhibit[] };

    expect(Object.keys(body).sort()).toEqual([...ROOM_KEYS, 'exhibits'].sort());
    expect(body).toMatchObject(expectedRoom);
    expect(body.exhibits.map((exhibit) => exhibit.slug)).toEqual(
      expectedExhibits.map((exhibit) => exhibit.slug),
    );

    for (const exhibit of body.exhibits) {
      expect(Object.keys(exhibit).sort()).toEqual([...EXHIBIT_KEYS].sort());
      expect(exhibit.roomSlug).toBe(expectedRoom.slug);
    }
  });

  it('GET /api/rooms/:slug returns 404 with { statusCode, message }', async () => {
    const response = await request(app.getHttpServer()).get('/api/rooms/atlantis').expect(404);

    expect(response.body).toEqual({
      statusCode: 404,
      message: 'Room "atlantis" not found',
    });
    expect(Object.keys(response.body as object).sort()).toEqual([...ERROR_KEYS].sort());
  });
});
