import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';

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

/**
 * Apply the HTTP-level setup shared by `main.ts` and the e2e tests.
 * Keeping it here means tests exercise the same prefix, pipes, CORS and
 * Swagger document as the running API.
 */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');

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
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Museum 2046 API')
    .setDescription('REST API for the Museum 2046 experience (La Nuit de l’Info 2026).')
    .setVersion('1.0')
    .addTag('health', 'Service and dependency checks')
    .addTag('rooms', 'Themed rooms and their exhibits')
    .addTag('exhibits', 'Search the collection and read exhibit stories')
    .addTag('tours', 'Guided tours and their ordered stops')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);
}
