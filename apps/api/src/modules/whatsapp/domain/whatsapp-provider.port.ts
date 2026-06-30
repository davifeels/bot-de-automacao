/**
 * Porta (interface) que todo provider de WhatsApp deve implementar.
 * Mantém o restante da aplicação (intent router, módulos de domínio) cego
 * a qual canal está sendo usado — troca de provider é configuração, não
 * reescrita de regra de negócio (ver docs/architecture.md §6).
 */
export interface OutboundTextMessage {
  to: string; // E.164
  body: string;
}

export interface OutboundTemplateMessage {
  to: string;
  templateName: string;
  languageCode: string;
  params: string[];
}

export interface OutboundMediaMessage {
  to: string;
  mediaUrl: string;
  type: 'image' | 'video' | 'audio' | 'document' | 'sticker';
  caption?: string;
}

export interface DownloadedMedia {
  buffer: Buffer;
  mimeType: string;
}

export const WHATSAPP_PROVIDER = 'WHATSAPP_PROVIDER';

export interface WhatsappProviderPort {
  sendText(message: OutboundTextMessage): Promise<void>;
  sendTemplate(message: OutboundTemplateMessage): Promise<void>;
  sendMedia(message: OutboundMediaMessage): Promise<void>;
  downloadMedia(mediaId: string): Promise<DownloadedMedia>;
  verifyWebhookSignature(rawBody: Buffer, signatureHeader: string | undefined): boolean;
}
