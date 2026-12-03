import { Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const logger = new Logger('HTTP');

/** Strip control characters so a crafted URL cannot forge log lines. */
export function safeLogPath(path: string): string {
  return path.replace(/[\u0000-\u001f\u007f]/g, '');
}

export interface RequestLogEntry {
  method: string;
  path: string;
  statusCode: number;
  durationMs: number;
  contentLength?: string | number | readonly string[];
  requestId: string;
}

/**
 * One line per request: method, path, status, duration and size.
 * Query strings, headers (secrets) and bodies (including uploads) are never
 * part of the line.
 */
export function formatRequestLog(entry: RequestLogEntry): string {
  const size = entry.contentLength === undefined ? '' : ` ${String(entry.contentLength)}b`;

  return (
    `${entry.method} ${safeLogPath(entry.path)} ${entry.statusCode} ` +
    `${entry.durationMs.toFixed(1)}ms${size} request=${entry.requestId}`
  );
}

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const startedAt = process.hrtime.bigint();
  const requestId = randomUUID();

  res.setHeader('X-Request-Id', requestId);

  res.on('finish', () => {
    const message = formatRequestLog({
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Number(process.hrtime.bigint() - startedAt) / 1_000_000,
      contentLength: res.getHeader('content-length'),
      requestId,
    });

    if (res.statusCode >= 500) {
      logger.error(message);
    } else {
      logger.log(message);
    }
  });

  next();
}
