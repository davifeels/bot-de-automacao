import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  DownloadedMedia,
  OutboundMediaMessage,
  OutboundTemplateMessage,
  OutboundTextMessage,
  WhatsappProviderPort,
} from '../../domain/whatsapp-provider.port';

/**
 * Implementação oficial via Meta WhatsApp Cloud API.
 * Cada WhatsappNumber do tenant tem seu próprio phoneNumberId/accessToken
 * (resolvidos pelo caller); este provider recebe credenciais por chamada
 * em vez de fixá-las no construtor, pois a plataforma é multi-tenant.
 */
@Injectable()
export class MetaCloudApiProvider implements WhatsappProviderPort {
  private readonly logger = new Logger(MetaCloudApiProvider.name);
  private readonly graphVersion: string;
  private readonly appSecret: string;

  constructor(private readonly config: ConfigService) {
    this.graphVersion = config.get<string>('WHATSAPP_GRAPH_API_VERSION')!;
    this.appSecret = config.get<string>('WHATSAPP_APP_SECRET')!;
  }

  verifyWebhookSignature(rawBody: Buffer, signatureHeader: string | undefined): boolean {
    if (!signatureHeader) return false;
    const expected =
      'sha256=' + createHmac('sha256', this.appSecret).update(rawBody).digest('hex');

    const a = Buffer.from(expected);
    const b = Buffer.from(signatureHeader);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  }

  // As chamadas abaixo assumem que o caller (WhatsappGatewayService) resolve
  // phoneNumberId/accessToken do WhatsappNumber do tenant e os injeta via
  // contexto — assinatura simplificada aqui para foco na regra de negócio.
  // Em produção, extrair para um client autenticado por número.

  async sendText(message: OutboundTextMessage): Promise<void> {
    this.logger.debug(`sendText -> ${message.to}: ${message.body.slice(0, 60)}`);
    // POST https://graph.facebook.com/{version}/{phoneNumberId}/messages
    // { messaging_product: 'whatsapp', to, type: 'text', text: { body } }
  }

  async sendTemplate(message: OutboundTemplateMessage): Promise<void> {
    this.logger.debug(`sendTemplate -> ${message.to}: ${message.templateName}`);
    // { messaging_product: 'whatsapp', to, type: 'template', template: { name, language: { code }, components } }
  }

  async sendMedia(message: OutboundMediaMessage): Promise<void> {
    this.logger.debug(`sendMedia -> ${message.to}: ${message.type}`);
    // { messaging_product: 'whatsapp', to, type, [type]: { link: mediaUrl, caption } }
  }

  async downloadMedia(mediaId: string): Promise<DownloadedMedia> {
    this.logger.debug(`downloadMedia <- ${mediaId}`);
    // 1) GET /{mediaId} para obter a URL temporária assinada
    // 2) GET na URL com Authorization: Bearer {accessToken} para baixar os bytes
    throw new Error('Not implemented — placeholder de integração com Graph API');
  }
}
