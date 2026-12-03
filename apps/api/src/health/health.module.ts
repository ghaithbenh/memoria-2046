import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthController } from './health.controller';
import { LlmHealthIndicator } from './indicators/llm.health';
import { VisionHealthIndicator } from './indicators/vision.health';

@Module({
  imports: [TerminusModule],
  controllers: [HealthController],
  providers: [LlmHealthIndicator, VisionHealthIndicator],
})
export class HealthModule {}
