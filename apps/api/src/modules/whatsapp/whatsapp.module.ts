import { Module } from '@nestjs/common';
import { AgendaModule } from '@modules/agenda/agenda.module';
import { WebhookController } from './presentation/webhook.controller';
import { IntentRouterService } from './application/intent-router.service';
import { InboundMessageProcessor } from './application/inbound-message.processor';
import { OutboundMessageProcessor } from './application/outbound-message.processor';
import { MetaCloudApiProvider } from './infrastructure/providers/meta-cloud-api.provider';
import { WHATSAPP_PROVIDER } from './domain/whatsapp-provider.port';

@Module({
  imports: [AgendaModule],
  controllers: [WebhookController],
  providers: [
    IntentRouterService,
    InboundMessageProcessor,
    OutboundMessageProcessor,
    MetaCloudApiProvider,
    { provide: WHATSAPP_PROVIDER, useExisting: MetaCloudApiProvider },
  ],
  exports: [WHATSAPP_PROVIDER],
})
export class WhatsappModule {}
