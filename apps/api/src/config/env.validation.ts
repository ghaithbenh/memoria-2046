import { plainToInstance, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  validateSync,
} from 'class-validator';

/**
 * Environment variables required by the API.
 * ConfigModule calls `validateEnvironment` once at boot, so a missing or
 * malformed variable crashes fast with a readable message instead of
 * failing later at runtime.
 */
export class EnvironmentVariables {
  @Matches(/^postgres(ql)?:\/\/.+/i, {
    message: 'DATABASE_URL must be a PostgreSQL connection string (postgresql://...)',
  })
  DATABASE_URL!: string;

  // Optional on purpose: the AI guide has a fallback when the key is missing.
  @IsOptional()
  @IsString()
  ANTHROPIC_API_KEY?: string;

  // Optional: DocAgent's agents use Gemini when set, their rules otherwise.
  @IsOptional()
  @IsString()
  GEMINI_API_KEY?: string;

  @IsOptional()
  @IsString()
  GEMINI_MODEL?: string;

  @Matches(/^https?:\/\/.+/i, {
    message: 'VISION_URL must be an http(s) URL',
  })
  VISION_URL!: string;

  @IsString()
  @IsNotEmpty()
  VISION_INTERNAL_KEY!: string;

  @IsString()
  @IsNotEmpty()
  CORS_ORIGIN!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT?: number;

  @IsOptional()
  @IsIn(['development', 'production', 'test'])
  NODE_ENV?: 'development' | 'production' | 'test';
}

export function validateEnvironment(config: Record<string, unknown>): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validated, { skipMissingProperties: false });

  if (errors.length > 0) {
    const details = errors.flatMap((error) => Object.values(error.constraints ?? {})).join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  return validated;
}
