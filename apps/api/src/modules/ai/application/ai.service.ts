import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '@infra/prisma/prisma.service';
import { LLM_PROVIDER, LlmProviderPort } from '../domain/llm-provider.port';

const CONTEXT_WINDOW_SIZE = 10;

@Injectable()
export class AiService {
  constructor(
    @Inject(LLM_PROVIDER) private readonly llm: LlmProviderPort,
    private readonly prisma: PrismaService,
  ) {}

  summarize(text: string): Promise<string> {
    return this.llm.complete([
      { role: 'system', content: 'Resuma o texto a seguir em português, de forma objetiva.' },
      { role: 'user', content: text },
    ]);
  }

  translate(text: string, targetLanguage: string): Promise<string> {
    return this.llm.complete([
      { role: 'system', content: `Traduza o texto a seguir para ${targetLanguage}.` },
      { role: 'user', content: text },
    ]);
  }

  proofread(text: string): Promise<string> {
    return this.llm.complete([
      { role: 'system', content: 'Corrija a ortografia e gramática em português do texto a seguir, mantendo o tom original.' },
      { role: 'user', content: text },
    ]);
  }

  /** Pergunta livre com memória contextual — últimas N mensagens da conversa do usuário. */
  async ask(userId: string, question: string): Promise<string> {
    const history = await this.prisma.conversationMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: CONTEXT_WINDOW_SIZE,
    });

    const messages = history
      .reverse()
      .filter((m) => m.body)
      .map((m) => ({
        role: (m.direction === 'INBOUND' ? 'user' : 'assistant') as const,
        content: m.body!,
      }));

    return this.llm.complete([
      { role: 'system', content: 'Você é o assistente pessoal do usuário no WhatsApp. Responda de forma direta e útil.' },
      ...messages,
      { role: 'user', content: question },
    ]);
  }
}
