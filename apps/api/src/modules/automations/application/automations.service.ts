import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Queue } from 'bullmq';
import { PrismaService } from '@infra/prisma/prisma.service';
import { QUEUES } from '@infra/queue/queue.tokens';
import { CreateAutomationDto } from './dto/create-automation.dto';

@Injectable()
export class AutomationsService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(QUEUES.AUTOMATIONS) private readonly queue: Queue,
  ) {}

  async create(companyId: string, dto: CreateAutomationDto) {
    const rule = await this.prisma.automationRule.create({ data: { companyId, ...dto } });
    if (rule.isActive && rule.cronExpression) {
      await this.scheduleRepeatable(rule.id, rule.cronExpression);
    }
    return rule;
  }

  findAll(companyId: string) {
    return this.prisma.automationRule.findMany({ where: { companyId }, orderBy: { createdAt: 'desc' } });
  }

  async update(companyId: string, id: string, dto: Partial<CreateAutomationDto> & { isActive?: boolean }) {
    await this.ensureOwnership(companyId, id);
    const rule = await this.prisma.automationRule.update({ where: { id }, data: dto });

    await this.unscheduleRepeatable(id);
    if (rule.isActive && rule.cronExpression) {
      await this.scheduleRepeatable(rule.id, rule.cronExpression);
    }
    return rule;
  }

  async remove(companyId: string, id: string) {
    await this.ensureOwnership(companyId, id);
    await this.unscheduleRepeatable(id);
    await this.prisma.automationRule.delete({ where: { id } });
  }

  runs(companyId: string, id: string) {
    return this.prisma.automationRun.findMany({
      where: { ruleId: id, rule: { companyId } },
      orderBy: { executedAt: 'desc' },
    });
  }

  private async scheduleRepeatable(ruleId: string, cronExpression: string) {
    await this.queue.add('run-automation', { ruleId }, { repeat: { pattern: cronExpression }, jobId: ruleId });
  }

  private async unscheduleRepeatable(ruleId: string) {
    const repeatables = await this.queue.getRepeatableJobs();
    const existing = repeatables.find((r) => r.id === ruleId);
    if (existing) await this.queue.removeRepeatableByKey(existing.key);
  }

  private async ensureOwnership(companyId: string, id: string) {
    const rule = await this.prisma.automationRule.findFirst({ where: { id, companyId } });
    if (!rule) throw new NotFoundException('Automação não encontrada');
  }
}
