import { formatRequestLog, safeLogPath } from '../../src/common/logging/request-logger.middleware';

describe('request logger', () => {
  it('logs method, path, status, duration, size and request id', () => {
    const line = formatRequestLog({
      method: 'GET',
      path: '/api/exhibits',
      statusCode: 200,
      durationMs: 12.34,
      contentLength: 812,
      requestId: 'req-1',
    });

    expect(line).toBe('GET /api/exhibits 200 12.3ms 812b request=req-1');
  });

  it('omits the size when the response has no content-length', () => {
    const line = formatRequestLog({
      method: 'GET',
      path: '/api/health',
      statusCode: 200,
      durationMs: 1,
      requestId: 'req-2',
    });

    expect(line).toBe('GET /api/health 200 1.0ms request=req-2');
  });

  it('strips control characters so URLs cannot forge log lines', () => {
    expect(safeLogPath('/api/rooms\r\nGET /admin')).toBe('/api/roomsGET /admin');
    expect(safeLogPath('/api/rooms\u0000\u001f')).toBe('/api/rooms');
  });

  it('never includes headers or bodies (only the request path is logged)', () => {
    const line = formatRequestLog({
      method: 'POST',
      path: '/api/vision',
      statusCode: 201,
      durationMs: 5,
      requestId: 'req-3',
    });

    expect(line).not.toContain('authorization');
    expect(line).not.toContain('image');
  });
});
