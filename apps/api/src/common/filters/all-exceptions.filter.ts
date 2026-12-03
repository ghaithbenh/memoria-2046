import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

interface ErrorWithStatus {
  status?: unknown;
  statusCode?: unknown;
}

/**
 * Every error leaves the API as { statusCode, message }.
 * Client errors from Express (for example a body-parser 413) are mapped too;
 * unexpected 5xx errors are logged without bodies/headers and reported as a
 * generic message so internal details never leak to the browser.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const statusCode = this.extractStatus(exception);

    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR && !(exception instanceof HttpException)) {
      const stack = exception instanceof Error ? exception.stack : String(exception);
      this.logger.error('Unhandled exception', stack);
    }

    response.status(statusCode).json({
      statusCode,
      message: this.extractMessage(exception, statusCode),
    });
  }

  private extractStatus(exception: unknown): number {
    if (exception instanceof HttpException) {
      return exception.getStatus();
    }

    const candidate = exception as ErrorWithStatus;
    const rawStatus = candidate.statusCode ?? candidate.status;

    if (typeof rawStatus === 'number' && rawStatus >= HttpStatus.BAD_REQUEST && rawStatus <= 599) {
      return rawStatus;
    }

    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private extractMessage(exception: unknown, statusCode: number): string {
    if (!(exception instanceof HttpException)) {
      if (statusCode === HttpStatus.PAYLOAD_TOO_LARGE) {
        return 'Request body too large';
      }
      if (statusCode === HttpStatus.BAD_REQUEST) {
        return 'Invalid request body';
      }
      if (statusCode < HttpStatus.INTERNAL_SERVER_ERROR) {
        return exception instanceof Error && exception.message
          ? exception.message
          : 'Request failed';
      }
      return 'Internal server error';
    }

    const body: unknown = exception.getResponse();

    if (typeof body === 'string') {
      return body;
    }

    if (typeof body === 'object' && body !== null && 'message' in body) {
      const value: unknown = (body as { message: unknown }).message;

      if (Array.isArray(value)) {
        // ValidationPipe sends an array of messages; keep it readable in one string.
        return value.map(String).join('; ');
      }

      if (typeof value === 'string') {
        return value;
      }
    }

    return exception.message;
  }
}
