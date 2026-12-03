import { Injectable, NotFoundException } from '@nestjs/common';
import type { TourDetailDto, TourDto } from '../common/dto/tour.dto';
import { toTourDto, toTourStopDto } from '../common/mappers/tour.mapper';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ToursService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<TourDto[]> {
    const tours = await this.prisma.tour.findMany({
      orderBy: { title: 'asc' },
    });

    return tours.map(toTourDto);
  }

  async findOne(slug: string): Promise<TourDetailDto> {
    const tour = await this.prisma.tour.findUnique({
      where: { slug },
      include: {
        stops: {
          include: { exhibit: { include: { room: true } } },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!tour) {
      throw new NotFoundException(`Tour "${slug}" not found`);
    }

    return {
      ...toTourDto(tour),
      stops: tour.stops.map(toTourStopDto),
    };
  }
}
