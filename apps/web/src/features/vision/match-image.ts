// Usage: const { matches } = await matchImage(blob, controller.signal);
import type { VisionMatchResponse } from '@museum/shared';

import { API_URL } from '@/lib/api';

const TIMEOUT_MS = 8000;

/** Thrown when the vision module cannot be reached or answers with an error. */
export class VisionUnavailableError extends Error {
  constructor(reason: string) {
    super(`Vision module unavailable: ${reason}`);
    this.name = 'VisionUnavailableError';
  }
}

/** POST /api/vision/match with one image (multipart field "image"). */
export async function matchImage(image: Blob, signal?: AbortSignal): Promise<VisionMatchResponse> {
  const body = new FormData();
  body.append('image', image, image instanceof File ? image.name : 'capture.jpg');

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  const forwardAbort = () => controller.abort();
  signal?.addEventListener('abort', forwardAbort);

  try {
    const response = await fetch(`${API_URL}/vision/match`, {
      method: 'POST',
      body,
      signal: controller.signal,
    });
    if (!response.ok) throw new VisionUnavailableError(`HTTP ${response.status}`);
    const data = (await response.json()) as VisionMatchResponse;
    return { matches: Array.isArray(data.matches) ? data.matches : [], fallback: data.fallback };
  } catch (error) {
    if (error instanceof VisionUnavailableError) throw error;
    throw new VisionUnavailableError(error instanceof Error ? error.message : 'network');
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', forwardAbort);
  }
}
