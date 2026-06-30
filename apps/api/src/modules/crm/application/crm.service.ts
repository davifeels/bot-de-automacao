import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@infra/prisma/prisma.service';
import { CreateClientDto } from './dto/create-client.dto';
import { CreateInteractionDto } from './dto/create-interaction.dto';

@Injectable()
export class CrmService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, dto: CreateClientDto) {
    return this.prisma.client.create({ data: { userId, ...dto } });
  }

  findAll(userId: string, search?: string) {
    return this.prisma.client.findMany({
      where: {
        userId,
        ...(search
          ? { OR: [{ name: { contains: search, mode: 'insensitive' } }, { phoneNumber: { contains: search } }] }
          : {}),
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(userId: string, id: string) {
    const client = await this.prisma.client.findFirst({
      where: { id, userId },
      include: { interactions: { orderBy: { createdAt: 'desc' } } },
    });
    if (!client) throw new NotFoundException('Cliente não encontrado');
    return client;
  }

  async update(userId: string, id: string, dto: Partial<CreateClientDto>) {
    await this.findOne(userId, id);
    return this.prisma.client.update({ where: { id }, data: dto });
  }

  async addInteraction(userId: string, clientId: string, dto: CreateInteractionDto) {
    await this.findOne(userId, clientId);
    return this.prisma.clientInteraction.create({
      data: {
        clientId,
        type: dto.type,
        content: dto.content,
        followUpAt: dto.followUpAt ? new Date(dto.followUpAt) : undefined,
      },
    });
  }
}
