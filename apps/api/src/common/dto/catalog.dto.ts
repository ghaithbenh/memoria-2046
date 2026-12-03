import type { Era, Exhibit, ExhibitDetail, Room } from '@museum/shared';
import { ApiProperty } from '@nestjs/swagger';

// Response DTOs mirror the shared contract exactly (see packages/shared).
// The classes give Swagger a runtime shape and examples.

export class RoomDto implements Room {
  @ApiProperty({ example: 'clx0room0000000000000001' })
  id!: string;

  @ApiProperty({ example: 'connected' })
  slug!: string;

  @ApiProperty({ example: 'Connected Lives' })
  name!: string;

  @ApiProperty({ example: 'The internet moves into our pockets and reshapes daily life.' })
  description!: string;

  @ApiProperty({ example: '#2563eb', description: 'Hex color used by the UI' })
  color!: string;

  @ApiProperty({ example: '/rooms/connected.webp' })
  coverUrl!: string;
}

export class ExhibitDto implements Exhibit {
  @ApiProperty({ example: 'clx0exhibit00000000000001' })
  id!: string;

  @ApiProperty({ example: 'iphone-2007' })
  slug!: string;

  @ApiProperty({ example: 'The iPhone' })
  title!: string;

  @ApiProperty({ example: 2007 })
  year!: number;

  @ApiProperty({ enum: ['PAST', 'FUTURE'], example: 'PAST' })
  era!: Era;

  @ApiProperty({ example: "A touchscreen phone that put the internet in everyone's pocket." })
  summary!: string;

  @ApiProperty({ example: 'When Apple unveiled the iPhone in January 2007, it combined...' })
  story!: string;

  @ApiProperty({ example: 'The smartphone became the most personal computer most people own.' })
  impact!: string;

  @ApiProperty({ example: '/exhibits/iphone-2007.webp' })
  imageUrl!: string;

  @ApiProperty({ example: 'The original 2007 iPhone held in a hand' })
  imageAlt!: string;

  @ApiProperty({ type: [String], example: ['smartphone', 'mobile internet', 'apple'] })
  tags!: string[];

  @ApiProperty({ example: 'connected', description: 'Slug of the room the exhibit belongs to' })
  roomSlug!: string;
}

export class ExhibitDetailDto extends ExhibitDto implements ExhibitDetail {
  @ApiProperty({ type: () => RoomDto })
  room!: RoomDto;

  @ApiProperty({
    type: () => [ExhibitDto],
    description: 'Up to 4 exhibits from the same room or sharing a tag',
  })
  related!: ExhibitDto[];
}

export class RoomWithExhibitsDto extends RoomDto {
  @ApiProperty({ type: () => [ExhibitDto], description: 'Exhibits in this room, sorted by year' })
  exhibits!: ExhibitDto[];
}
