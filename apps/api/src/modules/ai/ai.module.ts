import { Module } from '@nestjs/common';
import { AiController } from './presentation/ai.controller';
import { AiService } from './application/ai.service';
import { ClaudeProvider } from './infrastructure/claude.provider';
import { LLM_PROVIDER } from './domain/llm-provider.port';

@Module({
  controllers: [AiController],
  providers: [AiService, ClaudeProvider, { provide: LLM_PROVIDER, useExisting: ClaudeProvider }],
  exports: [AiService, LLM_PROVIDER],
})
export class AiModule {}
