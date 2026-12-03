import { CacheInterceptor } from '@nestjs/cache-manager';
import { Controller, Get, Param, Query, UseInterceptors } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { ExhibitDetailDto, ExhibitDto } from '../common/dto/catalog.dto';
import { ErrorDto } from '../common/dto/error.dto';
import { ExhibitQueryDto } from './dto/exhibit-query.dto';
import { ExhibitsService } from './exhibits.service';

@ApiTags('exhibits')
@Controller('exhibits')
@UseInterceptors(CacheInterceptor)
export class ExhibitsController {
  constructor(private readonly exhibitsService: ExhibitsService) {}

  @Get()
  @ApiOperation({ summary: 'Search exhibits, sorted by year' })
  @ApiQuery({ name: 'room', required: false, example: 'minds', description: 'Filter by room slug' })
  @ApiQuery({
    name: 'era',
    required: false,
    schema: { type: 'string', enum: ['PAST', 'FUTURE'], example: 'FUTURE' },
    description: 'Filter by era',
  })
  @ApiQuery({
    name: 'from',
    required: false,
    type: Number,
    example: 2027,
    description: 'First year (inclusive), 2006-2046',
  })
  @ApiQuery({
    name: 'to',
    required: false,
    type: Number,
    example: 2046,
    description: 'Last year (inclusive), 2006-2046',
  })
  @ApiQuery({
    name: 'q',
    required: false,
    example: 'memory',
    description: 'Searches title, summary and tags (case-insensitive, max 100 chars)',
  })
  @ApiOkResponse({ type: [ExhibitDto], description: 'Matching exhibits' })
  @ApiBadRequestResponse({ type: ErrorDto, description: 'Invalid query parameter' })
  findAll(@Query() query: ExhibitQueryDto): Promise<ExhibitDto[]> {
    return this.exhibitsService.findAll(query);
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get one exhibit with its room and 4 related exhibits' })
  @ApiParam({ name: 'slug', example: 'iphone-2007' })
  @ApiOkResponse({ type: ExhibitDetailDto })
  @ApiNotFoundResponse({ type: ErrorDto, description: 'Unknown exhibit slug' })
  findOne(@Param('slug') slug: string): Promise<ExhibitDetailDto> {
    return this.exhibitsService.findOne(slug);
  }
}
