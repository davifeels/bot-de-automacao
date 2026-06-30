import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class CreateReminderDto {
  @ApiProperty({ example: 15, description: 'Minutos antes do evento (5, 15, 30, 60, 1440...)' })
  @IsInt()
  @Min(1)
  offsetMin: number;
}
