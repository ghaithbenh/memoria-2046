import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';

/** Boot the real AppModule with the same HTTP setup as main.ts. */
export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  // configureApp registers the parsers with production limits.
  const app = moduleRef.createNestApplication({ bodyParser: false });

  configureApp(app);
  await app.init();

  return app;
}
