import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HealthIndicator, HealthIndicatorResult } from '@nestjs/terminus';

const VISION_TIMEOUT_MS = 1_500;

/**
 * Probes the Python vision service. Camera mode is optional, so an unreachable
 * service reports `up` with `mode: "fallback"` instead of failing the API
 * health check and the demo.
 */
@Injectable()
export class VisionHealthIndicator extends HealthIndicator {
  constructor(private readonly config: ConfigService) {
    super();
  }

  async check(key: string): Promise<HealthIndicatorResult> {
    const startedAt = Date.now();
    const baseUrl = this.config.getOrThrow<string>('VISION_URL');
    const internalKey = this.config.getOrThrow<string>('VISION_INTERNAL_KEY');

    try {
      const response = await fetch(new URL('health', withTrailingSlash(baseUrl)), {
        signal: AbortSignal.timeout(VISION_TIMEOUT_MS),
        headers: { 'x-internal-key': internalKey },
      });
      const latencyMs = Date.now() - startedAt;

      if (!response.ok) {
        return this.getStatus(key, true, {
          reachable: true,
          healthy: false,
          mode: 'fallback',
          httpStatus: response.status,
          latencyMs,
          message: 'Vision service answered with an error; camera mode will use its fallback',
        });
      }

      return this.getStatus(key, true, {
        reachable: true,
        healthy: true,
        mode: 'live',
        httpStatus: response.status,
        latencyMs,
        message: 'Vision service reachable',
      });
    } catch {
      return this.getStatus(key, true, {
        reachable: false,
        healthy: false,
        mode: 'fallback',
        latencyMs: Date.now() - startedAt,
        message: 'Vision service unreachable; camera mode will use its fallback',
      });
    }
  }
}

function withTrailingSlash(value: string): string {
  return value.endsWith('/') ? value : `${value}/`;
}
