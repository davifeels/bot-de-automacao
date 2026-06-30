import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@infra/prisma/prisma.service';
import { CreateNoteDto } from './dto/create-note.dto';

@Injectable()
export class NotesService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, dto: CreateNoteDto) {
    return this.prisma.note.create({ data: { userId, content: dto.content, tags: dto.tags ?? [] } });
  }

  findAll(userId: string, search?: string) {
    return this.prisma.note.findMany({
      where: {
        userId,
        ...(search ? { content: { contains: search, mode: 'insensitive' } } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async remove(userId: string, id: string) {
    const note = await this.prisma.note.findFirst({ where: { id, userId } });
    if (!note) throw new NotFoundException('Nota não encontrada');
    await this.prisma.note.delete({ where: { id } });
  }
}
