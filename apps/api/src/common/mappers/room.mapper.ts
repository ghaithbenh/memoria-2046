import type { Room as PrismaRoom } from '@prisma/client';
import { RoomDto } from '../dto/catalog.dto';

export function toRoomDto(room: PrismaRoom): RoomDto {
  return {
    id: room.id,
    slug: room.slug,
    name: room.name,
    description: room.description,
    color: room.color,
    coverUrl: room.coverUrl,
  };
}
