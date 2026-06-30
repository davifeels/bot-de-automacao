import { Injectable, NotFoundException } from '@nestjs/common';
import { TaskPriority, TaskStatus } from '@prisma/client';
import { PrismaService } from '@infra/prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: { ...dto, userId, dueAt: dto.dueAt ? new Date(dto.dueAt) : undefined },
    });
  }

  findAll(userId: string, status?: TaskStatus, priority?: TaskPriority) {
    return this.prisma.task.findMany({
      where: { userId, status, priority },
      orderBy: [{ priority: 'desc' }, { dueAt: 'asc' }],
    });
  }

  async update(userId: string, id: string, dto: UpdateTaskDto) {
    await this.ensureOwnership(userId, id);
    return this.prisma.task.update({
      where: { id },
      data: { ...dto, dueAt: dto.dueAt ? new Date(dto.dueAt) : undefined },
    });
  }

  async remove(userId: string, id: string) {
    await this.ensureOwnership(userId, id);
    await this.prisma.task.delete({ where: { id } });
  }

  private async ensureOwnership(userId: string, id: string) {
    const task = await this.prisma.task.findFirst({ where: { id, userId } });
    if (!task) throw new NotFoundException('Tarefa não encontrada');
  }
}
