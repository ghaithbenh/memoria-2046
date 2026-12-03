import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HealthIndicator, HealthIndicatorResult } from '@nestjs/terminus';

/**
 * Placeholder for the Python vision service (apps/vision).
 * It always reports "up" on purpose: camera mode is optional, the vision
 * container may not run locally, and /health must never fail the demo.
 * TODO (P7): replace with GET {VISION_URL}/health + short timeout.
 */
@Injectable()
export class VisionHealthIndicator extends HealthIndicator {
  constructor(private readonly config: ConfigService) {
    super();
  }

  check(key: string): HealthIndicatorResult {
    const configured = Boolean(this.config.get<string>('VISION_URL'));

    return this.getStatus(key, true, {
      configured,
      message: 'Placeholder check — vision service not probed yet',
    });
  }
}
