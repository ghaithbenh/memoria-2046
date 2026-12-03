import type { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import type { Request, Response } from 'express';
import type { Observable } from 'rxjs';
import { tap } from 'rxjs';

export const PUBLIC_CACHE_CONTROL = 'public, max-age=60, stale-while-revalidate=30';

/**
 * Cache successful GET responses for 60 s (the same window as the server cache),
 * but never cache health checks, mutations or errors.
 */
@Injectable()
export class CacheHeadersInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    if (request.method !== 'GET' || request.path === '/api/health') {
      response.setHeader('Cache-Control', 'no-store');
      return next.handle();
    }

    return next.handle().pipe(
      tap({
        next: () => {
          response.setHeader(
            'Cache-Control',
            response.statusCode < 400 ? PUBLIC_CACHE_CONTROL : 'no-store',
          );
        },
        error: () => {
          response.setHeader('Cache-Control', 'no-store');
        },
      }),
    );
  }
}
