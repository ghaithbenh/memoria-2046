import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HealthIndicator, HealthIndicatorResult } from '@nestjs/terminus';

/**
 * Placeholder for the Anthropic (AI guide) dependency.
 * Reports "up" even without a key because the guide falls back to
 * pre-written answers; a missing key is degraded, not a failure.
 * TODO (P4): replace with a real, cheap API check (or a cached last-call status).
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
      message: configured
        ? 'API key configured (not probed yet)'
        : 'No API key — AI guide will use its fallback',
    });
  }
}
