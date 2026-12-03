import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  exhibitsFileSchema,
  roomsFileSchema,
  toursFileSchema,
  type Era,
  type ExhibitSeed,
  type RoomSeed,
  type TourSeed,
} from '@museum/shared';
import type { ZodType, ZodTypeDef } from 'zod';

const CONTENT_DIR = join(__dirname, '..', '..', '..', 'packages', 'content');

function readContentFile<T>(fileName: string, schema: ZodType<T, ZodTypeDef, unknown>): T {
  const raw: unknown = JSON.parse(readFileSync(join(CONTENT_DIR, fileName), 'utf8'));
  return schema.parse(raw);
}

/** The same files the API is seeded from, so tests follow content changes. */
export const contentRooms = readContentFile<RoomSeed[]>('rooms.json', roomsFileSchema);
export const contentExhibits = readContentFile<ExhibitSeed[]>('exhibits.json', exhibitsFileSchema);
export const contentTours = readContentFile<TourSeed[]>('tours.json', toursFileSchema);

export function eraForYear(year: number): Era {
  return year <= 2026 ? 'PAST' : 'FUTURE';
}

export function sortByYearThenTitle<T extends { year: number; title: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.year - b.year || a.title.localeCompare(b.title, 'en'));
}
