import type { DocAnalyzeRequest, DocChatRequest, DocChatTurn, DocLang } from '@museum/shared';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

/** Longest document accepted: about 3,000 words, far more than an exhibit sheet. */
export const MAX_DOC_CHARS = 20_000;

export class DocAnalyzeDto implements DocAnalyzeRequest {
  @ApiProperty({ example: 'Titre : La première greffe de cornée imprimée\nAnnée : 2031\n…' })
  @IsString()
  @MinLength(1)
  @MaxLength(MAX_DOC_CHARS)
  text!: string;

  @ApiPropertyOptional({
    enum: ['fr', 'en'],
    description: 'Language of the answers. Detected when omitted.',
  })
  @IsOptional()
  @IsIn(['fr', 'en'])
  lang?: DocLang;
}

export class DocChatTurnDto implements DocChatTurn {
  @ApiProperty({ enum: ['user', 'assistant'] })
  @IsIn(['user', 'assistant'])
  role!: 'user' | 'assistant';

  @ApiProperty()
  @IsString()
  @MaxLength(4_000)
  content!: string;
}

export class DocChatDto extends DocAnalyzeDto implements DocChatRequest {
  @ApiProperty({ example: 'Simplifie le texte pour des enfants de 10 ans.' })
  @IsString()
  @MinLength(1)
  @MaxLength(1_000)
  message!: string;

  @ApiPropertyOptional({ type: [DocChatTurnDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => DocChatTurnDto)
  history?: DocChatTurnDto[];
}
