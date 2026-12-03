import { CacheInterceptor } from '@nestjs/cache-manager';
import { Controller, Get, Param, UseInterceptors } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorDto } from '../common/dto/error.dto';
import { TourDetailDto, TourDto } from '../common/dto/tour.dto';
import { ToursService } from './tours.service';

@ApiTags('tours')
@Controller('tours')
@UseInterceptors(CacheInterceptor)
export class ToursController {
  constructor(private readonly toursService: ToursService) {}

  @Get()
  @ApiOperation({ summary: 'List guided tours, sorted by title' })
  @ApiOkResponse({ type: [TourDto], description: 'Every guided tour' })
  findAll(): Promise<TourDto[]> {
    return this.toursService.findAll();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get one tour and its stops in walking order' })
  @ApiParam({ name: 'slug', example: 'how-we-got-here' })
  @ApiOkResponse({ type: TourDetailDto })
  @ApiNotFoundResponse({ type: ErrorDto, description: 'Unknown tour slug' })
  findOne(@Param('slug') slug: string): Promise<TourDetailDto> {
    return this.toursService.findOne(slug);
  }
}
