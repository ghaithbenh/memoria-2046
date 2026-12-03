// Exact key sets from the shared contract. Extra keys (roomId, createdAt, ...)
// would mean a Prisma row leaked through the mapper.
export const ROOM_KEYS = ['id', 'slug', 'name', 'description', 'color', 'coverUrl'] as const;

export const EXHIBIT_KEYS = [
  'id',
  'slug',
  'title',
  'year',
  'era',
  'summary',
  'story',
  'impact',
  'imageUrl',
  'imageAlt',
  'tags',
  'roomSlug',
] as const;

export const EXHIBIT_DETAIL_KEYS = [...EXHIBIT_KEYS, 'room', 'related'] as const;

export const TOUR_KEYS = ['id', 'slug', 'title', 'description', 'durationMin'] as const;

export const TOUR_DETAIL_KEYS = [...TOUR_KEYS, 'stops'] as const;

export const TOUR_STOP_KEYS = ['order', 'narration', 'exhibit'] as const;

export const ERROR_KEYS = ['statusCode', 'message'] as const;
