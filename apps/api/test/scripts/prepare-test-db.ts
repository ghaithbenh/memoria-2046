import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { assertTestDatabase, resolveTestDatabaseUrl } from '../test-database';

const apiRoot = resolve(__dirname, '..', '..');
const databaseUrl = resolveTestDatabaseUrl();
assertTestDatabase(databaseUrl);

const env = { ...process.env, DATABASE_URL: databaseUrl, NODE_ENV: 'test' };

function run(executable: string, args: string[]): void {
  execFileSync(executable, args, { cwd: apiRoot, env, stdio: 'inherit' });
}

console.log('Preparing e2e database...');
run(process.execPath, [require.resolve('prisma/build/index.js'), 'migrate', 'deploy']);
run(process.execPath, [
  '-r',
  require.resolve('ts-node/register'),
  resolve(apiRoot, 'prisma', 'seed.ts'),
]);
console.log('e2e database ready.');
