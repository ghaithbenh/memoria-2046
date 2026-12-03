import { assertTestDatabase, resolveTestDatabaseUrl } from './test-database';

// Runs before any test module is imported, so ConfigModule sees these values.
const databaseUrl = resolveTestDatabaseUrl();
assertTestDatabase(databaseUrl);

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = databaseUrl;
process.env.VISION_URL = process.env.VISION_URL ?? 'http://localhost:8000';
process.env.VISION_INTERNAL_KEY = process.env.VISION_INTERNAL_KEY ?? 'test-vision-key';
process.env.CORS_ORIGIN = process.env.CORS_ORIGIN ?? 'http://localhost:5173';
