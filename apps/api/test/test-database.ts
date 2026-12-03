export const DEFAULT_TEST_DATABASE_URL =
  'postgresql://postgres:postgres@localhost:5432/museum2046_test?schema=public';

export function resolveTestDatabaseUrl(): string {
  return process.env.DATABASE_URL?.trim() || DEFAULT_TEST_DATABASE_URL;
}

/**
 * Refuse to migrate or seed anything whose database name does not look like a
 * test database. This keeps `npm run test:e2e` from touching development or
 * production data when DATABASE_URL is exported by mistake.
 */
export function assertTestDatabase(databaseUrl: string): void {
  let databaseName: string;

  try {
    databaseName = decodeURIComponent(new URL(databaseUrl).pathname.replace(/^\//, ''));
  } catch {
    throw new Error(`DATABASE_URL is not a valid URL: ${databaseUrl}`);
  }

  if (!/(^|[_-])test([_-]|$)/i.test(databaseName)) {
    throw new Error(
      `Refusing to run e2e tests against database "${databaseName}". ` +
        'The database name must contain "test" (for example museum2046_test).',
    );
  }
}
