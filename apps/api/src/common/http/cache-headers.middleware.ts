import type { NextFunction, Request, Response } from 'express';

/** Sensible defaults: the cache interceptor opts successful GETs back in. */
export function defaultCacheHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Cache-Control', 'no-store');
  next();
}
