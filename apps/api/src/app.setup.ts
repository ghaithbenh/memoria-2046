import type { INestApplication } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import compression from 'compression';
import helmet from 'helmet';
import { requestLogger } from './common/logging/request-logger.middleware';
import { CacheHeadersInterceptor } from './common/http/cache-headers.interceptor';
import { defaultCacheHeaders } from './common/http/cache-headers.middleware';
import { contentLengthLimit } from './common/http/content-length-limit.middleware';
import { MAX_JSON_BODY, MAX_REQUEST_BYTES } from './config/request-limits';

/** `useBodyParser` is provided by NestApplication but not by INestApplication. */
type AppWithBodyParser = INestApplication & {
  // NestApplication injects `rawBody` itself, so only type + options are passed.
  useBodyParser: (
    type: 'json' | 'urlencoded',
    options: { limit: string; extended?: boolean },
  ) => unknown;
};

/** "http://a,http://b" -> ["http://a", "http://b"], "*" -> allow all (dev only). */
function parseCorsOrigins(value: string): boolean | string[] {
  if (value.trim() === '*') {
    return true;
  }
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function shouldCompress(
  req: Parameters<typeof compression.filter>[0],
  res: Parameters<typeof compression.filter>[1],
): boolean {
  const contentType = String(res.getHeader('Content-Type') ?? '');
  if (contentType.startsWith('text/event-stream')) {
    // Compressing SSE buffers tokens and breaks the guide stream (P4).
    return false;
  }
  return compression.filter(req, res);
}

/**
 * Apply the HTTP-level setup shared by `main.ts` and the e2e tests.
 * Keeping it here means tests exercise the same prefix, parsers, pipes, CORS,
 * cache headers and Swagger document as the running API.
 */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');

  // Strong validators make conditional GETs reliable.
  const expressApp = app.getHttpAdapter().getInstance() as {
    set: (setting: string, value: unknown) => void;
  };
  expressApp.set('etag', 'strong');

  app.use(requestLogger);
  app.use(defaultCacheHeaders);
  app.use(compression({ filter: shouldCompress }));
  app.use(contentLengthLimit(MAX_REQUEST_BYTES));

  // Nest's built-in parsers are disabled (bodyParser: false) so these are the
  // only ones, and their limits apply to every request.
  const appWithBodyParser = app as AppWithBodyParser;
  appWithBodyParser.useBodyParser('json', { limit: MAX_JSON_BODY });
  appWithBodyParser.useBodyParser('urlencoded', {
    limit: MAX_JSON_BODY,
    extended: true,
  });

  // Swagger UI needs inline scripts/styles, hence the relaxed CSP.
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
        },
      },
    }),
  );

  const config = app.get(ConfigService);

  app.enableCors({
    origin: parseCorsOrigins(config.getOrThrow<string>('CORS_ORIGIN')),
    credentials: true,
    exposedHeaders: ['X-Request-Id', 'ETag'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useGlobalInterceptors(new CacheHeadersInterceptor());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Museum 2046 API')
    .setDescription('REST API for the Museum 2046 experience (La Nuit de l’Info 2026).')
    .setVersion('1.0')
    .addTag('health', 'Service and dependency checks')
    .addTag('rooms', 'Themed rooms and their exhibits')
    .addTag('exhibits', 'Search the collection and read exhibit stories')
    .addTag('tours', 'Guided tours and their ordered stops')
    .addTag('docagent', 'DocAgent: multi-agent document assistant for exhibit sheets')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);
}
