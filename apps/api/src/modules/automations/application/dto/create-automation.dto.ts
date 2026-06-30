import { ApiProperty } from '@nestjs/swagger';
import { AutomationTrigger } from '@prisma/client';
import { IsEnum, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateAutomationDto {
  @ApiProperty({ example: 'Bom dia automático' })
  @IsString()
  name: string;

  @ApiProperty({ enum: AutomationTrigger, default: AutomationTrigger.CRON })
  @IsEnum(AutomationTrigger)
  triggerType: AutomationTrigger;

  @ApiProperty({ required: false, example: '0 7 * * *' })
  @IsOptional()
  @IsString()
  cronExpression?: string;

  @ApiProperty({ example: 'daily_summary' })
  @IsString()
  actionType: string;

  @ApiProperty({ type: 'object', additionalProperties: true })
  @IsObject()
  config: Record<string, unknown>;
}
