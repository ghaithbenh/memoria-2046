import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from '../helpers/create-test-app';

interface ErrorBody {
  statusCode: number;
  message: string;
}

describe('HTTP hardening (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('sends a request id on every response', async () => {
    const response = await request(app.getHttpServer()).get('/api/rooms').expect(200);

    expect(response.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('caches successful GETs and revalidates them with a strong ETag', async () => {
    const first = await request(app.getHttpServer()).get('/api/rooms').expect(200);

    expect(first.headers['cache-control']).toContain('public');
    expect(first.headers['cache-control']).toContain('max-age=60');
    expect(first.headers.etag).toMatch(/^"[^"]+"$/);

    const second = await request(app.getHttpServer())
      .get('/api/rooms')
      .set('If-None-Match', first.headers.etag)
      .expect(304);

    expect(second.text).toBe('');
  });

  it('compresses JSON responses when the client accepts gzip', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/exhibits')
      .set('Accept-Encoding', 'gzip')
      .expect(200);

    expect(response.headers['content-encoding']).toBe('gzip');
  });

  it('never caches errors', async () => {
    const response = await request(app.getHttpServer()).get('/api/does-not-exist').expect(404);

    expect(response.headers['cache-control']).toBe('no-store');
  });

  it('rejects JSON bodies over 1 MB with a 413', async () => {
    const oversized = JSON.stringify({ payload: 'x'.repeat(1024 * 1024 + 10) });

    const response = await request(app.getHttpServer())
      .post('/api/rooms')
      .set('Content-Type', 'application/json')
      .send(oversized)
      .expect(413);

    const body = response.body as ErrorBody;
    expect(body).toEqual({ statusCode: 413, message: 'Request body too large' });
  });

  it('rejects requests over the hard 9 MB ceiling before parsing', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/rooms')
      .set('Content-Type', 'application/json')
      .set('Content-Length', String(10 * 1024 * 1024))
      .send('{}')
      .expect(413);

    const body = response.body as ErrorBody;
    expect(body.statusCode).toBe(413);
    expect(body.message).toBe('Request body too large');
  });

  it('throttles each route to 100 requests per minute by default', async () => {
    for (let index = 0; index < 100; index += 1) {
      await request(app.getHttpServer()).get('/api/tours').expect(200);
    }

    const blocked = await request(app.getHttpServer()).get('/api/tours').expect(429);
    const body = blocked.body as ErrorBody;

    expect(body.statusCode).toBe(429);
    expect(body.message).toContain('Too Many Requests');
    expect(blocked.headers['retry-after']).toBeDefined();
  });
});
