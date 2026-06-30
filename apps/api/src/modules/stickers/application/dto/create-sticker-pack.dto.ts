import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateStickerPackDto {
  @ApiProperty({ example: 'Memes do trabalho' })
  @IsString()
  name: string;
}
