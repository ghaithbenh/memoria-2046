import type { Prisma, Tour as PrismaTour } from '@prisma/client';
import { TourDto, TourStopDto } from '../dto/tour.dto';
import { toExhibitDto } from './exhibit.mapper';

export type TourStopWithExhibit = Prisma.TourStopGetPayload<{
  include: { exhibit: { include: { room: true } } };
}>;

export function toTourDto(tour: PrismaTour): TourDto {
  return {
    id: tour.id,
    slug: tour.slug,
    title: tour.title,
    description: tour.description,
    durationMin: tour.durationMin,
  };
}

export function toTourStopDto(stop: TourStopWithExhibit): TourStopDto {
  return {
    order: stop.order,
    narration: stop.narration,
    exhibit: toExhibitDto(stop.exhibit),
  };
}
