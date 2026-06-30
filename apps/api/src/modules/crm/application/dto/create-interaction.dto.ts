import { ApiProperty } from '@nestjs/swagger';
import { InteractionType } from '@prisma/client';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateInteractionDto {
  @ApiProperty({ enum: InteractionType, example: InteractionType.FOLLOW_UP })
  @IsEnum(InteractionType)
  type: InteractionType;

  @ApiProperty({ example: 'Cliente pediu para retornar na próxima semana' })
  @IsString()
  content: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  followUpAt?: string;
}
