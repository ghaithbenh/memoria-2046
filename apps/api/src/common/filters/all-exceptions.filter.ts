import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

/**
 * Every error leaves the API as { statusCode, message }.
 * Unexpected errors are logged server-side and reported as a generic 500 so
 * internal details never leak to the browser.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    const statusCode =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    if (!(exception instanceof HttpException)) {
      const stack = exception instanceof Error ? exception.stack : String(exception);
      this.logger.error('Unhandled exception', stack);
    }

    response.status(statusCode).json({
      statusCode,
      message: this.extractMessage(exception),
    });
  }

  private extractMessage(exception: unknown): string {
    if (!(exception instanceof HttpException)) {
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
