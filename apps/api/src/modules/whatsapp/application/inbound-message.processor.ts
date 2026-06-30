import { Processor, WorkerHost, InjectQueue } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job, Queue } from 'bullmq';
import { QUEUES } from '@infra/queue/queue.tokens';
import { PrismaService } from '@infra/prisma/prisma.service';
import { RequestContext } from '@common/context/request-context';
import { IntentRouterService } from './intent-router.service';
import { WhatsappWebhookPayload } from '../domain/webhook-payload.types';
import { EventsService } from '@modules/agenda/application/events.service';

/**
 * Processa cada evento de webhook fora do ciclo de request HTTP.
 * Resolve tenant/usuário pelo número, classifica a intenção e despacha
 * para o módulo de domínio correspondente. A resposta ao usuário é sempre
 * enfileirada em outbound-messages — o processor nunca chama o provider
 * de WhatsApp diretamente.
 */
@Processor(QUEUES.INBOUND_MESSAGES)
export class InboundMessageProcessor extends WorkerHost {
  private readonly logger = new Logger(InboundMessageProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly intentRouter: IntentRouterService,
    private readonly events: EventsService,
    @InjectQueue(QUEUES.OUTBOUND_MESSAGES) private readonly outboundQueue: Queue,
  ) {
    super();
  }

  async process(job: Job<WhatsappWebhookPayload>): Promise<void> {
    const change = job.data.entry?.[0]?.changes?.[0]?.value;
    const message = change?.messages?.[0];
    if (!message || !change) return;

    const companyId = await this.resolveCompanyId(change.metadata.phone_number_id);
    if (!companyId) {
      this.logger.warn(`Número desconhecido: ${change.metadata.phone_number_id}`);
      return;
    }

    await RequestContext.run({ requestId: job.id ?? 'job', companyId, userId: null }, async () => {
      const user = await this.resolveOrCreateUser(companyId, message.from, change.contacts?.[0]?.profile?.name);

      if (message.type !== 'text' || !message.text) {
        await this.reply(user.phoneNumber, 'Recebi sua mídia! Esse tipo de conteúdo já está sendo processado.');
        return; // mídia (áudio/imagem/etc.) é tratada pelos workers dos módulos específicos (transcription, stickers)
      }

      const routed = await this.intentRouter.route(message.text.body, { userId: user.id, companyId });
      const reply = await this.dispatch(routed, user.id, message.text.body);
      await this.reply(user.phoneNumber, reply);
    });
  }

  private async dispatch(routed: { intent: string; entities: Record<string, unknown> }, userId: string, rawText: string): Promise<string> {
    switch (routed.intent) {
      case 'event.create':
        return this.events.createFromNaturalLanguage(userId, rawText);
      // demais intents (reminder.*, task.*, transaction.*, note.*, sticker.*, ai.*, ...)
      // delegam para o service do módulo correspondente seguindo o mesmo padrão.
      default:
        return 'Ainda não sei responder isso, mas estou aprendendo! 🤖';
    }
  }

  private async reply(toPhoneNumber: string, body: string): Promise<void> {
    await this.outboundQueue.add('send-text', { to: toPhoneNumber, body });
  }

  private async resolveCompanyId(phoneNumberId: string): Promise<string | null> {
    const whatsappNumber = await this.prisma.whatsappNumber.findUnique({ where: { phoneNumberId } });
    return whatsappNumber?.companyId ?? null;
  }

  private async resolveOrCreateUser(companyId: string, phoneNumber: string, name?: string) {
    return this.prisma.user.upsert({
      where: { companyId_phoneNumber: { companyId, phoneNumber } },
      update: {},
      create: { companyId, phoneNumber, name, role: 'VIEWER' },
    });
  }
}
