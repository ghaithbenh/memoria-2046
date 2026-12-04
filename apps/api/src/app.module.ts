import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { validateEnvironment } from './config/env.validation';
import { DocAgentModule } from './docagent/docagent.module';
import { throttlerOptions } from './config/rate-limit';
import { ExhibitsModule } from './exhibits/exhibits.module';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { RoomsModule } from './rooms/rooms.module';
import { ToursModule } from './tours/tours.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      // Read apps/api/.env first, then the monorepo root .env.
      envFilePath: ['.env', '../../.env'],
      validate: validateEnvironment,
    }),
    // In-memory HTTP cache: GET responses stay fresh for 60 seconds.
    CacheModule.register({ isGlobal: true, ttl: 60_000 }),
    // Per-route limits: guide 10/min, vision 20/min, docagent 20/min, everything else 100/min.
    ThrottlerModule.forRoot([...throttlerOptions]),
    PrismaModule,
    HealthModule,
    RoomsModule,
    ExhibitsModule,
    ToursModule,
    DocAgentModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AppModule {}
