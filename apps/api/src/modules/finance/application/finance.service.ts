import { Injectable, NotFoundException } from '@nestjs/common';
import { TransactionType } from '@prisma/client';
import { PrismaService } from '@infra/prisma/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';

@Injectable()
export class FinanceService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, dto: CreateTransactionDto) {
    return this.prisma.transaction.create({
      data: {
        userId,
        type: dto.type,
        amountCents: dto.amountCents,
        description: dto.description,
        categoryId: dto.categoryId,
        occurredAt: new Date(dto.occurredAt),
        installments: dto.installments,
      },
    });
  }

  findAll(userId: string, from?: Date, to?: Date, type?: TransactionType) {
    return this.prisma.transaction.findMany({
      where: {
        userId,
        type,
        ...(from || to ? { occurredAt: { gte: from, lte: to } } : {}),
      },
      orderBy: { occurredAt: 'desc' },
      include: { category: true },
    });
  }

  async remove(userId: string, id: string) {
    const transaction = await this.prisma.transaction.findFirst({ where: { id, userId } });
    if (!transaction) throw new NotFoundException('Transação não encontrada');
    await this.prisma.transaction.delete({ where: { id } });
  }

  async report(userId: string, from: Date, to: Date) {
    const transactions = await this.prisma.transaction.findMany({
      where: { userId, occurredAt: { gte: from, lte: to } },
    });

    const incomeCents = transactions.filter((t) => t.type === 'INCOME').reduce((sum, t) => sum + t.amountCents, 0);
    const expenseCents = transactions.filter((t) => t.type === 'EXPENSE').reduce((sum, t) => sum + t.amountCents, 0);

    return {
      period: { from, to },
      incomeCents,
      expenseCents,
      balanceCents: incomeCents - expenseCents,
      transactionCount: transactions.length,
    };
  }
}
