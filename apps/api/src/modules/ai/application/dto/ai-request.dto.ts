import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class SummarizeDto {
  @ApiProperty()
  @IsString()
  text: string;
}

export class TranslateDto {
  @ApiProperty()
  @IsString()
  text: string;

  @ApiProperty({ example: 'en' })
  @IsString()
  targetLanguage: string;
}

export class ProofreadDto {
  @ApiProperty()
  @IsString()
  text: string;
}

export class AskDto {
  @ApiProperty()
  @IsString()
  question: string;

  @ApiProperty({ required: false, description: 'Quando omitido, usa a memória contextual do usuário' })
  @IsOptional()
  @IsString()
  conversationId?: string;
}
