import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, AuthenticatedUser } from '@common/decorators/current-user.decorator';
import { AiService } from '../application/ai.service';
import { AskDto, ProofreadDto, SummarizeDto, TranslateDto } from '../application/dto/ai-request.dto';

@ApiTags('ai')
@Controller('ai')
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post('summarize')
  summarize(@Body() dto: SummarizeDto) {
    return this.ai.summarize(dto.text);
  }

  @Post('translate')
  translate(@Body() dto: TranslateDto) {
    return this.ai.translate(dto.text, dto.targetLanguage);
  }

  @Post('proofread')
  proofread(@Body() dto: ProofreadDto) {
    return this.ai.proofread(dto.text);
  }

  @Post('ask')
  ask(@CurrentUser() user: AuthenticatedUser, @Body() dto: AskDto) {
    return this.ai.ask(user.id, dto.question);
  }
}
