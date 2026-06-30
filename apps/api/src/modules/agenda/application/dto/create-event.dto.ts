import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateEventDto {
  @ApiProperty({ example: 'Reunião com cliente' })
  @IsString()
  title: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ example: '2026-07-02T14:00:00-03:00' })
  @IsDateString()
  startAt: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  endAt?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiProperty({ required: false, description: 'RFC5545 RRULE para recorrência (ex: academia todos os dias)' })
  @IsOptional()
  @IsString()
  recurrenceRule?: string;
}
