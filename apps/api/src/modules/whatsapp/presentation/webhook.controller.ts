import { Controller, Get, Headers, HttpCode, HttpStatus, Post, Query, Req } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { ApiExcludeController } from '@nestjs/swagger';
import { Queue } from 'bullmq';
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';
import { Public } from '@common/decorators/public.decorator';
import { QUEUES } from '@infra/queue/queue.tokens';
import { MetaCloudApiProvider } from '../infrastructure/providers/meta-cloud-api.provider';
import { WhatsappWebhookPayload } from '../domain/webhook-payload.types';

/**
 * Recebe eventos da Meta Cloud API. Responde em <200ms: valida assinatura,
 * checa idempotência e apenas enfileira — todo processamento pesado acontece
 * no InboundMessageProcessor (worker), nunca aqui.
 */
@ApiExcludeController()
@Controller('webhooks/whatsapp')
export class WebhookController {
  constructor(
    @InjectQueue(QUEUES.INBOUND_MESSAGES) private readonly inboundQueue: Queue,
    private readonly provider: MetaCloudApiProvider,
    private readonly config: ConfigService,
  ) {}

  @Public()
  @Get()
  verify(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ): string {
    const expected = this.config.get<string>('WHATSAPP_VERIFY_TOKEN');
    if (mode === 'subscribe' && token === expected) {
      return challenge;
    }
    throw new Error('Verify token inválido');
  }

  @Public()
  @Post()
  @HttpCode(HttpStatus.OK)
  async receive(@Req() req: Request, @Headers('x-hub-signature-256') signature?: string): Promise<{ received: true }> {
    const rawBody = (req as unknown as { rawBody: Buffer }).rawBody;

    if (!this.provider.verifyWebhookSignature(rawBody, signature)) {
      // Não revela detalhe ao chamador — apenas confirma recebimento e descarta.
      return { received: true };
    }

    const payload = req.body as WhatsappWebhookPayload;
    await this.inboundQueue.add('process-webhook-event', payload, {
      jobId: this.extractIdempotencyKey(payload),
    });

    return { received: true };
  }

  private extractIdempotencyKey(payload: WhatsappWebhookPayload): string | undefined {
    return payload.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.id;
  }
}
