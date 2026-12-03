import { ApiProperty } from '@nestjs/swagger';

// Every error thrown by the API (HTTP exceptions included) is shaped by
// AllExceptionsFilter into exactly these two fields.
export class ErrorDto {
  @ApiProperty({ example: 404 })
  statusCode!: number;

  @ApiProperty({ example: 'Room "atlantis" not found' })
  message!: string;
}
