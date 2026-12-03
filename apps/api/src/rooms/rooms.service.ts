import { Injectable, NotFoundException } from '@nestjs/common';
import { RoomWithExhibitsDto } from '../common/dto/catalog.dto';
import type { RoomDto } from '../common/dto/catalog.dto';
import { toExhibitDto } from '../common/mappers/exhibit.mapper';
import { toRoomDto } from '../common/mappers/room.mapper';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RoomsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<RoomDto[]> {
    const rooms = await this.prisma.room.findMany({
      orderBy: { name: 'asc' },
    });

    return rooms.map(toRoomDto);
  }

  async findOne(slug: string): Promise<RoomWithExhibitsDto> {
    const room = await this.prisma.room.findUnique({
      where: { slug },
      include: {
        exhibits: {
          include: { room: true },
          orderBy: [{ year: 'asc' }, { title: 'asc' }],
        },
      },
    });

    if (!room) {
      throw new NotFoundException(`Room "${slug}" not found`);
    }

    return {
      ...toRoomDto(room),
      exhibits: room.exhibits.map(toExhibitDto),
    };
  }
}
