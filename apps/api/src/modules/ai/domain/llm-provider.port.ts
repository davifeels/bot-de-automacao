export interface LlmMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export const LLM_PROVIDER = 'LLM_PROVIDER';

export interface LlmProviderPort {
  complete(messages: LlmMessage[], options?: { maxTokens?: number }): Promise<string>;
}
