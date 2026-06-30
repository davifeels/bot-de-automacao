import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@infra/prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateEventDto) {
    return this.prisma.event.create({
      data: {
        userId,
        title: dto.title,
        description: dto.description,
        location: dto.location,
        startAt: new Date(dto.startAt),
        endAt: dto.endAt ? new Date(dto.endAt) : undefined,
        categoryId: dto.categoryId,
        recurrenceRule: dto.recurrenceRule,
      },
    });
  }

  async findAll(userId: string, from?: Date, to?: Date) {
    return this.prisma.event.findMany({
      where: {
        userId,
        ...(from || to
          ? { startAt: { gte: from, lte: to } }
          : {}),
      },
      orderBy: { startAt: 'asc' },
      include: { reminders: true, category: true },
    });
  }

  async findOne(userId: string, id: string) {
    const event = await this.prisma.event.findFirst({
      where: { id, userId },
      include: { reminders: true, category: true },
    });
    if (!event) throw new NotFoundException('Compromisso não encontrado');
    return event;
  }

  async update(userId: string, id: string, dto: UpdateEventDto) {
    await this.findOne(userId, id);
    return this.prisma.event.update({
      where: { id },
      data: {
        ...dto,
        startAt: dto.startAt ? new Date(dto.startAt) : undefined,
        endAt: dto.endAt ? new Date(dto.endAt) : undefined,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    await this.prisma.event.delete({ where: { id } });
  }

  /**
   * Cria um compromisso a partir de linguagem natural já classificada pelo
   * intent router (entities extraídas via function calling do LLM).
   * Aqui assumimos que o IntentRouterService já resolveu título/data/hora;
   * em uma implementação completa, as entidades chegariam tipadas via DTO
   * em vez de re-parsear o texto bruto.
   */
  async createFromNaturalLanguage(userId: string, rawText: string): Promise<string> {
    this.logger.debug(`Criando evento a partir de: "${rawText}"`);
    // Placeholder: a extração real de data/hora/título acontece no
    // IntentRouterService (function calling), que devolveria um CreateEventDto
    // pronto para createFromNaturalLanguage repassar para `create()`.
    return 'Para criar um compromisso, me diga o título e a data/hora — ex: "Reunião amanhã às 14h".';
  }
}
