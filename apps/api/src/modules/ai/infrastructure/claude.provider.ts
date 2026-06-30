import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LlmMessage, LlmProviderPort } from '../domain/llm-provider.port';

/**
 * Implementação via Claude API (Anthropic). Mantida atrás de LlmProviderPort
 * para permitir roteamento por custo/latência (ex: modelo menor para tarefas
 * simples) sem acoplar os módulos de domínio ao SDK específico.
 */
@Injectable()
export class ClaudeProvider implements LlmProviderPort {
  private readonly logger = new Logger(ClaudeProvider.name);
  private readonly apiKey?: string;

  constructor(config: ConfigService) {
    this.apiKey = config.get<string>('ANTHROPIC_API_KEY');
  }

  async complete(messages: LlmMessage[], options?: { maxTokens?: number }): Promise<string> {
    this.logger.debug(`Chamando Claude API com ${messages.length} mensagens`);
    // Integração real via @anthropic-ai/sdk: client.messages.create({ model, max_tokens, messages })
    // Para extração estruturada (intent router), usar tool use com schema JSON estrito.
    void options;
    return 'Resposta gerada pela IA (placeholder de integração).';
  }
}
