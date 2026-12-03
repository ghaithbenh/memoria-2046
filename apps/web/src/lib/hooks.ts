import type { ExhibitQuery } from '@museum/shared';
import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api';

/**
 * Query keys are centralised so other prompts (P6, P7, P4) can prefetch,
 * invalidate or read the same cache entries safely.
 */
export const queryKeys = {
  rooms: ['rooms'] as const,
  room: (slug: string) => ['rooms', slug] as const,
  exhibits: (query: ExhibitQuery = {}) => ['exhibits', query] as const,
  exhibit: (slug: string) => ['exhibits', slug] as const,
  tours: ['tours'] as const,
  tour: (slug: string) => ['tours', slug] as const,
};

/** All rooms, sorted by name by the API. */
export function useRooms() {
  return useQuery({
    queryKey: queryKeys.rooms,
    queryFn: ({ signal }) => api.rooms(signal),
  });
}

/** One room with its exhibits. Disabled until a slug is available. */
export function useRoom(slug: string | undefined) {
  return useQuery({
    queryKey: queryKeys.room(slug ?? ''),
    queryFn: ({ signal }) => api.room(slug as string, signal),
    enabled: Boolean(slug),
  });
}

/** Exhibits, optionally filtered by room, era, year range or text query. */
export function useExhibits(query: ExhibitQuery = {}) {
  return useQuery({
    queryKey: queryKeys.exhibits(query),
    queryFn: ({ signal }) => api.exhibits(query, signal),
  });
}

/** One exhibit with its room and related exhibits. */
export function useExhibit(slug: string | undefined) {
  return useQuery({
    queryKey: queryKeys.exhibit(slug ?? ''),
    queryFn: ({ signal }) => api.exhibit(slug as string, signal),
    enabled: Boolean(slug),
  });
}

/** All guided tours, sorted by title. */
export function useTours() {
  return useQuery({
    queryKey: queryKeys.tours,
    queryFn: ({ signal }) => api.tours(signal),
  });
}

/** One guided tour with its ordered stops. */
export function useTour(slug: string | undefined) {
  return useQuery({
    queryKey: queryKeys.tour(slug ?? ''),
    queryFn: ({ signal }) => api.tour(slug as string, signal),
    enabled: Boolean(slug),
  });
}
