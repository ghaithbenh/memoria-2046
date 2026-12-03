import type { Tour, TourDetail, TourStop } from '@museum/shared';
import { ApiProperty } from '@nestjs/swagger';
import { ExhibitDto } from './catalog.dto';

export class TourDto implements Tour {
  @ApiProperty({ example: 'clx0tour00000000000000001' })
  id!: string;

  @ApiProperty({ example: 'how-we-got-here' })
  slug!: string;

  @ApiProperty({ example: 'How We Got Here' })
  title!: string;

  @ApiProperty({ example: 'Four real milestones that connect 2006 to today.' })
  description!: string;

  @ApiProperty({ example: 22, description: 'Approximate duration in minutes' })
  durationMin!: number;
}

export class TourStopDto implements TourStop {
  @ApiProperty({ example: 1 })
  order!: number;

  @ApiProperty({
    example: 'It begins in a pocket: the iPhone makes the internet something we carry.',
  })
  narration!: string;

  @ApiProperty({ type: () => ExhibitDto })
  exhibit!: ExhibitDto;
}

export class TourDetailDto extends TourDto implements TourDetail {
  @ApiProperty({ type: () => [TourStopDto], description: 'Stops in walking order' })
  stops!: TourStopDto[];
}
