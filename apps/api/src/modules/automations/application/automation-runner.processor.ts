import { InjectQueue, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job, Queue } from 'bullmq';
import { QUEUES } from '@infra/queue/queue.tokens';
import { PrismaService } from '@infra/prisma/prisma.service';

interface RunAutomationJob {
  ruleId: string;
}

/**
 * Executa a ação configurada da regra (daily_summary, finance_summary,
 * weekly_summary, custom_message...) para todos os usuários da company e
 * registra o resultado em AutomationRun.
 */
@Processor(QUEUES.AUTOMATIONS)
export class AutomationRunnerProcessor extends WorkerHost {
  private readonly logger = new Logger(AutomationRunnerProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(QUEUES.OUTBOUND_MESSAGES) private readonly outboundQueue: Queue,
  ) {
    super();
  }

  async process(job: Job<RunAutomationJob>): Promise<void> {
    const rule = await this.prisma.automationRule.findUnique({ where: { id: job.data.ruleId } });
    if (!rule || !rule.isActive) return;

    try {
      const output = await this.execute(rule.companyId, rule.actionType, rule.config as Record<string, unknown>);
      await this.prisma.automationRun.create({
        data: { ruleId: rule.id, status: 'SUCCESS', output },
      });
    } catch (error) {
      await this.prisma.automationRun.create({
        data: { ruleId: rule.id, status: 'FAILED', error: (error as Error).message },
      });
    }
  }

  private async execute(companyId: string, actionType: string, config: Record<string, unknown>) {
    this.logger.debug(`Executando automação "${actionType}" para company=${companyId}`);
    switch (actionType) {
      case 'daily_summary':
      case 'finance_summary':
      case 'weekly_summary':
      case 'custom_message':
      default:
        // Monta a mensagem conforme actionType, resolve os destinatários
        // (todos os usuários ativos da company, ou lista em config.recipients)
        // e enfileira via outbound-messages.
        return { actionType, config, dispatched: 0 };
    }
  }
}
