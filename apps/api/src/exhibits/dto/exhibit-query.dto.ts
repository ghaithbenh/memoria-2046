import type { Era, ExhibitQuery } from '@museum/shared';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

// Query string DTO for GET /exhibits. Numbers arrive as strings from the URL,
// hence @Type(() => Number) with the global ValidationPipe transform enabled.
export class ExhibitQueryDto implements ExhibitQuery {
  @IsOptional()
  @IsString()
  room?: string;

  @IsOptional()
  @IsIn(['PAST', 'FUTURE'])
  era?: Era;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2006)
  @Max(2046)
  from?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2006)
  @Max(2046)
  to?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;
}
