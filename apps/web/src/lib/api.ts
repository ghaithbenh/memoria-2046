import type { Exhibit, ExhibitDetail, ExhibitQuery, Room, Tour, TourDetail } from '@museum/shared';

/** A room with its exhibits, as returned by `GET /rooms/:slug`. */
export interface RoomDetail extends Room {
  exhibits: Exhibit[];
}

const DEFAULT_API_URL = 'http://localhost:3000/api';

/**
 * Base URL of the REST API, including the `/api` prefix.
 * Configure it with `VITE_API_URL` (see apps/web/.env.example).
 */
export const API_URL = (import.meta.env.VITE_API_URL ?? DEFAULT_API_URL).replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type QueryParams = object;

interface RequestOptions {
  params?: QueryParams;
  signal?: AbortSignal;
}

function buildQuery(params: QueryParams | undefined): string {
  if (!params) return '';

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    if (typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'boolean') {
      continue;
    }
    search.set(key, String(value));
  }

  const query = search.toString();
  return query ? `?${query}` : '';
}

function errorMessage(payload: unknown, status: number): string {
  if (payload && typeof payload === 'object' && 'message' in payload) {
    const { message } = payload as { message?: unknown };
    if (Array.isArray(message)) return message.join(', ');
    if (typeof message === 'string') return message;
  }
  return `Request failed with status ${status}`;
}

async function request<T>(path: string, { params, signal }: RequestOptions = {}): Promise<T> {
  const base = typeof window === 'undefined' ? 'http://localhost' : window.location.origin;
  const url = new URL(`${API_URL}${path}${buildQuery(params)}`, base);

  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      payload = undefined;
    }
    throw new ApiError(response.status, errorMessage(payload, response.status));
  }

  return (await response.json()) as T;
}

/** Typed HTTP client for every public catalogue route. */
export const api = {
  rooms: (signal?: AbortSignal) => request<Room[]>('/rooms', { signal }),

  room: (slug: string, signal?: AbortSignal) =>
    request<RoomDetail>(`/rooms/${encodeURIComponent(slug)}`, { signal }),

  exhibits: (query: ExhibitQuery = {}, signal?: AbortSignal) =>
    request<Exhibit[]>('/exhibits', { params: query, signal }),

  exhibit: (slug: string, signal?: AbortSignal) =>
    request<ExhibitDetail>(`/exhibits/${encodeURIComponent(slug)}`, { signal }),

  tours: (signal?: AbortSignal) => request<Tour[]>('/tours', { signal }),

  tour: (slug: string, signal?: AbortSignal) =>
    request<TourDetail>(`/tours/${encodeURIComponent(slug)}`, { signal }),
};
