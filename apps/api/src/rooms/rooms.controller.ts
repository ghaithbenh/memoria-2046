import { CacheInterceptor } from '@nestjs/cache-manager';
import { Controller, Get, Param, UseInterceptors } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { RoomDto, RoomWithExhibitsDto } from '../common/dto/catalog.dto';
import { ErrorDto } from '../common/dto/error.dto';
import { RoomsService } from './rooms.service';

@ApiTags('rooms')
@Controller('rooms')
@UseInterceptors(CacheInterceptor)
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Get()
  @ApiOperation({ summary: 'List all rooms, sorted by name' })
  @ApiOkResponse({ type: [RoomDto], description: 'Every themed room' })
  findAll(): Promise<RoomDto[]> {
    return this.roomsService.findAll();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get one room and its exhibits, sorted by year' })
  @ApiParam({ name: 'slug', example: 'connected' })
  @ApiOkResponse({ type: RoomWithExhibitsDto })
  @ApiNotFoundResponse({ type: ErrorDto, description: 'Unknown room slug' })
  findOne(@Param('slug') slug: string): Promise<RoomWithExhibitsDto> {
    return this.roomsService.findOne(slug);
  }
}
