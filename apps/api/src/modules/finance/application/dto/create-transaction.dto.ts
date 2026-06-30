import { ApiProperty } from '@nestjs/swagger';
import { TransactionType } from '@prisma/client';
import { IsDateString, IsEnum, IsInt, IsOptional, IsPositive, IsString, IsUUID } from 'class-validator';

export class CreateTransactionDto {
  @ApiProperty({ enum: TransactionType, example: TransactionType.EXPENSE })
  @IsEnum(TransactionType)
  type: TransactionType;

  @ApiProperty({ example: 5000, description: 'Valor em centavos (R$ 50,00)' })
  @IsInt()
  @IsPositive()
  amountCents: number;

  @ApiProperty({ example: 'Mercado' })
  @IsString()
  description: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiProperty({ example: '2026-06-30T12:00:00-03:00' })
  @IsDateString()
  occurredAt: string;

  @ApiProperty({ required: false, description: 'Total de parcelas, quando aplicável' })
  @IsOptional()
  @IsInt()
  installments?: number;
}
