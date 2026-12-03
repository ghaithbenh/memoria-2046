import { HttpStatus } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

/**
 * Reject oversized requests from their Content-Length before any bytes are
 * parsed. JSON has its own stricter limit in `configureApp`; this protects
 * future multipart uploads (for example the vision image endpoint) too.
 */
export function contentLengthLimit(maxBytes: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const header = req.headers['content-length'];
    if (header === undefined) {
      next();
      return;
    }

    const length = Number(header);
    if (Number.isFinite(length) && length > maxBytes) {
      // Do not keep reading a body we will discard.
      res.setHeader('Connection', 'close');
      res.status(HttpStatus.PAYLOAD_TOO_LARGE).json({
        statusCode: HttpStatus.PAYLOAD_TOO_LARGE,
        message: 'Request body too large',
      });
      return;
    }

    next();
  };
}
