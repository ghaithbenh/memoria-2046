import type { ExecutionContext } from '@nestjs/common';
import type { ThrottlerOptions } from '@nestjs/throttler';
import type { Request } from 'express';

export const RATE_LIMITS = {
  default: { limit: 100, ttl: 60_000 },
  guide: { limit: 10, ttl: 60_000 },
  vision: { limit: 20, ttl: 60_000 },
  docagent: { limit: 20, ttl: 60_000 },
} as const;

function pathMatches(context: ExecutionContext, prefix: string): boolean {
  const request = context.switchToHttp().getRequest<Request>();
  const path = request.path.toLowerCase();

  return path === prefix || path.startsWith(`${prefix}/`);
}

export function isGuideRequest(context: ExecutionContext): boolean {
  return pathMatches(context, '/api/guide');
}

export function isVisionRequest(context: ExecutionContext): boolean {
  return pathMatches(context, '/api/vision');
}

export function isDocAgentRequest(context: ExecutionContext): boolean {
  return pathMatches(context, '/api/docagent');
}

/**
 * Exactly one named throttler applies per request: the expensive AI guide is
 * limited to 10/min, vision and DocAgent to 20/min, everything else to 100/min.
 * Path-based so P4/P7 do not have to remember a decorator on every route.
 */
export const throttlerOptions: ThrottlerOptions[] = [
  {
    name: 'default',
    ...RATE_LIMITS.default,
    skipIf: (context) =>
      isGuideRequest(context) || isVisionRequest(context) || isDocAgentRequest(context),
  },
  {
    name: 'guide',
    ...RATE_LIMITS.guide,
    skipIf: (context) => !isGuideRequest(context),
  },
  {
    name: 'vision',
    ...RATE_LIMITS.vision,
    skipIf: (context) => !isVisionRequest(context),
  },
  {
    name: 'docagent',
    ...RATE_LIMITS.docagent,
    skipIf: (context) => !isDocAgentRequest(context),
  },
];
