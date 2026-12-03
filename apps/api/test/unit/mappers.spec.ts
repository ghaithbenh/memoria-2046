import type { Room as PrismaRoom, Tour as PrismaTour } from '@prisma/client';
import { Era } from '@prisma/client';
import { toExhibitDto, type ExhibitWithRoom } from '../../src/common/mappers/exhibit.mapper';
import { toRoomDto } from '../../src/common/mappers/room.mapper';
import {
  toTourDto,
  toTourStopDto,
  type TourStopWithExhibit,
} from '../../src/common/mappers/tour.mapper';
import { EXHIBIT_KEYS, ROOM_KEYS, TOUR_KEYS, TOUR_STOP_KEYS } from '../contract-keys';

const createdAt = new Date('2026-01-01T00:00:00.000Z');
const updatedAt = new Date('2026-01-02T00:00:00.000Z');

const room: PrismaRoom = {
  id: 'room_1',
  slug: 'connected',
  name: 'Connected Lives',
  description: 'Networks reshape daily life.',
  color: '#2563eb',
  coverUrl: '/rooms/connected.webp',
  createdAt,
  updatedAt,
};

const exhibit: ExhibitWithRoom = {
  id: 'exhibit_1',
  slug: 'iphone-2007',
  title: 'The iPhone',
  year: 2007,
  era: Era.PAST,
  summary: 'A touchscreen phone.',
  story: 'Apple combined a phone, a player and a browser.',
  impact: 'The smartphone became personal.',
  imageUrl: '/exhibits/iphone-2007.webp',
  imageAlt: 'An original iPhone',
  tags: ['smartphone', 'internet'],
  roomId: room.id,
  room,
  createdAt,
  updatedAt,
};

const tour: PrismaTour = {
  id: 'tour_1',
  slug: 'how-we-got-here',
  title: 'How We Got Here',
  description: 'Four real milestones.',
  durationMin: 22,
  createdAt,
  updatedAt,
};

describe('toRoomDto', () => {
  it('maps every shared Room field and drops database-only fields', () => {
    const dto = toRoomDto(room);

    expect(dto).toEqual({
      id: 'room_1',
      slug: 'connected',
      name: 'Connected Lives',
      description: 'Networks reshape daily life.',
      color: '#2563eb',
      coverUrl: '/rooms/connected.webp',
    });
    expect(Object.keys(dto).sort()).toEqual([...ROOM_KEYS].sort());
    expect(dto).not.toHaveProperty('createdAt');
    expect(dto).not.toHaveProperty('updatedAt');
  });
});

describe('toExhibitDto', () => {
  it('maps the shared Exhibit shape and exposes roomSlug instead of roomId', () => {
    const dto = toExhibitDto(exhibit);

    expect(dto).toEqual({
      id: 'exhibit_1',
      slug: 'iphone-2007',
      title: 'The iPhone',
      year: 2007,
      era: 'PAST',
      summary: 'A touchscreen phone.',
      story: 'Apple combined a phone, a player and a browser.',
      impact: 'The smartphone became personal.',
      imageUrl: '/exhibits/iphone-2007.webp',
      imageAlt: 'An original iPhone',
      tags: ['smartphone', 'internet'],
      roomSlug: 'connected',
    });
    expect(Object.keys(dto).sort()).toEqual([...EXHIBIT_KEYS].sort());
    expect(dto).not.toHaveProperty('roomId');
    expect(dto).not.toHaveProperty('room');
    expect(dto).not.toHaveProperty('createdAt');
    expect(dto).not.toHaveProperty('updatedAt');
  });
});

describe('toTourDto', () => {
  it('maps every shared Tour field and drops database-only fields', () => {
    const dto = toTourDto(tour);

    expect(dto).toEqual({
      id: 'tour_1',
      slug: 'how-we-got-here',
      title: 'How We Got Here',
      description: 'Four real milestones.',
      durationMin: 22,
    });
    expect(Object.keys(dto).sort()).toEqual([...TOUR_KEYS].sort());
    expect(dto).not.toHaveProperty('createdAt');
    expect(dto).not.toHaveProperty('updatedAt');
  });
});

describe('toTourStopDto', () => {
  it('maps a stop and its nested exhibit without database fields', () => {
    const stop: TourStopWithExhibit = {
      id: 'stop_1',
      order: 1,
      narration: 'It begins in a pocket.',
      tourId: tour.id,
      exhibitId: exhibit.id,
      exhibit,
    };

    const dto = toTourStopDto(stop);

    expect(dto.order).toBe(1);
    expect(dto.narration).toBe('It begins in a pocket.');
    expect(dto.exhibit).toEqual(toExhibitDto(exhibit));
    expect(Object.keys(dto).sort()).toEqual([...TOUR_STOP_KEYS].sort());
    expect(dto).not.toHaveProperty('id');
    expect(dto).not.toHaveProperty('tourId');
    expect(dto).not.toHaveProperty('exhibitId');
    expect(dto.exhibit).not.toHaveProperty('roomId');
  });
});
