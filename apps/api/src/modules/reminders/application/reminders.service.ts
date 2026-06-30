import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Queue } from 'bullmq';
import { PrismaService } from '@infra/prisma/prisma.service';
import { QUEUES } from '@infra/queue/queue.tokens';
import { CreateReminderDto } from './dto/create-reminder.dto';

@Injectable()
export class RemindersService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(QUEUES.REMINDERS) private readonly remindersQueue: Queue,
  ) {}

  async create(userId: string, eventId: string, dto: CreateReminderDto) {
    const event = await this.prisma.event.findFirst({ where: { id: eventId, userId } });
    if (!event) throw new NotFoundException('Compromisso não encontrado');

    const remindAt = new Date(event.startAt.getTime() - dto.offsetMin * 60_000);

    const reminder = await this.prisma.reminder.create({
      data: { eventId, remindAt, offsetMin: dto.offsetMin },
    });

    const delay = Math.max(remindAt.getTime() - Date.now(), 0);
    await this.remindersQueue.add('dispatch-reminder', { reminderId: reminder.id }, { delay, jobId: reminder.id });

    return reminder;
  }

  async findByEvent(userId: string, eventId: string) {
    const event = await this.prisma.event.findFirst({ where: { id: eventId, userId } });
    if (!event) throw new NotFoundException('Compromisso não encontrado');
    return this.prisma.reminder.findMany({ where: { eventId }, orderBy: { remindAt: 'asc' } });
  }

  async remove(userId: string, reminderId: string) {
    const reminder = await this.prisma.reminder.findFirst({
      where: { id: reminderId, event: { userId } },
    });
    if (!reminder) throw new NotFoundException('Lembrete não encontrado');

    await this.remindersQueue.remove(reminderId);
    await this.prisma.reminder.update({ where: { id: reminderId }, data: { status: 'CANCELED' } });
  }
}
