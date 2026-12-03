import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HealthIndicator, HealthIndicatorResult } from '@nestjs/terminus';

/**
 * The AI guide has a pre-written fallback, so a missing key is a degraded
 * mode rather than an unhealthy API. We check configuration only: probing
 * Anthropic on every health request would cost money and add latency.
 */
@Injectable()
export class LlmHealthIndicator extends HealthIndicator {
  constructor(private readonly config: ConfigService) {
    super();
  }

  check(key: string): HealthIndicatorResult {
    const configured = Boolean(this.config.get<string>('ANTHROPIC_API_KEY'));

    return this.getStatus(key, true, {
      configured,
      mode: configured ? 'live' : 'fallback',
      message: configured
        ? 'API key configured (not probed)'
        : 'No API key — AI guide will use its fallback',
    });
  }
}
