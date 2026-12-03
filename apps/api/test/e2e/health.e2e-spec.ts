import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { ERROR_KEYS } from '../contract-keys';
import { createTestApp } from '../helpers/create-test-app';

interface HealthBody {
  status: string;
  info: Record<string, { status: string; mode?: string }>;
}

interface SwaggerBody {
  paths: Record<
    string,
    {
      get?: {
        parameters?: {
          name: string;
          example?: unknown;
          schema?: { example?: unknown };
        }[];
      };
    }
  >;
}

describe('Health, Swagger and error handling (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health reports the database, vision and LLM as up', async () => {
    const response = await request(app.getHttpServer()).get('/api/health').expect(200);
    const body = response.body as HealthBody;

    expect(body.status).toBe('ok');
    expect(body.info.database.status).toBe('up');
    expect(body.info.vision.status).toBe('up');
    expect(body.info.llm.status).toBe('up');
    // External services degrade to fallbacks instead of failing the demo.
    expect(['live', 'fallback']).toContain(body.info.vision.mode);
    expect(body.info.llm.mode).toBe('fallback');
  });

  it('GET /api/health is never cached', async () => {
    const response = await request(app.getHttpServer()).get('/api/health').expect(200);
    expect(response.headers['cache-control']).toBe('no-store');
  });

  it('Swagger JSON exposes every public route', async () => {
    const response = await request(app.getHttpServer()).get('/api/docs-json').expect(200);
    const document = response.body as SwaggerBody;

    expect(Object.keys(document.paths)).toEqual(
      expect.arrayContaining([
        '/api/health',
        '/api/rooms',
        '/api/rooms/{slug}',
        '/api/exhibits',
        '/api/exhibits/{slug}',
        '/api/tours',
        '/api/tours/{slug}',
      ]),
    );

    const exhibitParameters = document.paths['/api/exhibits'].get?.parameters ?? [];
    expect(exhibitParameters.map((parameter) => parameter.name)).toEqual(
      expect.arrayContaining(['room', 'era', 'from', 'to', 'q']),
    );
    for (const parameter of exhibitParameters) {
      expect(parameter.example ?? parameter.schema?.example).toBeDefined();
    }
  });

  it('unknown routes return 404 with { statusCode, message }', async () => {
    const response = await request(app.getHttpServer()).get('/api/does-not-exist').expect(404);

    const body = response.body as { statusCode: number; message: string };
    expect(Object.keys(body).sort()).toEqual([...ERROR_KEYS].sort());
    expect(body.statusCode).toBe(404);
    expect(typeof body.message).toBe('string');
    expect(body.message.length).toBeGreaterThan(0);
  });
});
