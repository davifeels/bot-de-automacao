import { InjectQueue, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job, Queue } from 'bullmq';
import { PrismaService } from '@infra/prisma/prisma.service';
import { QUEUES } from '@infra/queue/queue.tokens';

interface DispatchReminderJob {
  reminderId: string;
}

/** Job agendado (delay) disparado no horário exato do lembrete — envia a mensagem e marca como SENT. */
@Processor(QUEUES.REMINDERS)
export class ReminderDispatchProcessor extends WorkerHost {
  private readonly logger = new Logger(ReminderDispatchProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(QUEUES.OUTBOUND_MESSAGES) private readonly outboundQueue: Queue,
  ) {
    super();
  }

  async process(job: Job<DispatchReminderJob>): Promise<void> {
    const reminder = await this.prisma.reminder.findUnique({
      where: { id: job.data.reminderId },
      include: { event: { include: { user: true } } },
    });

    if (!reminder || reminder.status !== 'PENDING') return;

    const { event } = reminder;
    const when = event.startAt.toLocaleString('pt-BR', { timeZone: event.user.timezone });

    await this.outboundQueue.add('send-text', {
      to: event.user.phoneNumber,
      body: `⏰ Lembrete: "${event.title}" às ${when}${event.location ? ` em ${event.location}` : ''}`,
    });

    await this.prisma.reminder.update({ where: { id: reminder.id }, data: { status: 'SENT' } });
  }
}
