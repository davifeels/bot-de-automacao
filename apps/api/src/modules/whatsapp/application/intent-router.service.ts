import { Injectable, Logger } from '@nestjs/common';

export interface RoutedIntent {
  intent: string;
  entities: Record<string, unknown>;
  confidence: number;
}

const KEYWORD_RULES: Array<{ pattern: RegExp; intent: string }> = [
  { pattern: /^\/sticker( hd| sem fundo)?$/i, intent: 'sticker.create' },
  { pattern: /^\/fig$/i, intent: 'sticker.create' },
  { pattern: /anota(r)? isso|salvar nota/i, intent: 'note.create' },
  { pattern: /mostrar notas/i, intent: 'note.list' },
  { pattern: /pesquisar nota/i, intent: 'note.search' },
  { pattern: /quanto gastei/i, intent: 'finance.report' },
  { pattern: /resumo (dos meus compromissos|do dia)/i, intent: 'agenda.summary' },
];

/**
 * Pipeline híbrido de NLU (ver docs/architecture.md §7):
 * 1) regras determinísticas para comandos explícitos (barato, instantâneo)
 * 2) fallback para function calling via LLM quando nenhuma regra casa
 */
@Injectable()
export class IntentRouterService {
  private readonly logger = new Logger(IntentRouterService.name);

  async route(text: string, context: { userId: string; companyId: string }): Promise<RoutedIntent> {
    for (const rule of KEYWORD_RULES) {
      if (rule.pattern.test(text)) {
        return { intent: rule.intent, entities: {}, confidence: 1 };
      }
    }

    return this.routeWithLlm(text, context);
  }

  private async routeWithLlm(
    text: string,
    _context: { userId: string; companyId: string },
  ): Promise<RoutedIntent> {
    this.logger.debug(`Roteando via LLM: "${text.slice(0, 80)}"`);
    // Chamada à Claude API com tool use / structured output forçando o schema
    // { intent: enum, entities: object } — nunca interpretar texto livre na mão.
    // Os possíveis intents mapeiam 1:1 para use-cases de cada módulo
    // (event.create, reminder.create, task.create, transaction.create, ai.ask, ...).
    return { intent: 'ai.ask', entities: { text }, confidence: 0.5 };
  }
}
