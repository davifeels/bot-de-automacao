import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUES } from '@infra/queue/queue.tokens';
import { MetaCloudApiProvider } from '../infrastructure/providers/meta-cloud-api.provider';

interface SendTextJob {
  to: string;
  body: string;
}

@Processor(QUEUES.OUTBOUND_MESSAGES)
export class OutboundMessageProcessor extends WorkerHost {
  private readonly logger = new Logger(OutboundMessageProcessor.name);

  constructor(private readonly provider: MetaCloudApiProvider) {
    super();
  }

  async process(job: Job<SendTextJob>): Promise<void> {
    if (job.name === 'send-text') {
      await this.provider.sendText({ to: job.data.to, body: job.data.body });
      return;
    }
    this.logger.warn(`Job de envio desconhecido: ${job.name}`);
  }
}
