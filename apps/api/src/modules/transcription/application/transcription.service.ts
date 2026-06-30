import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '@infra/prisma/prisma.service';
import { QUEUES } from '@infra/queue/queue.tokens';

@Injectable()
export class TranscriptionService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(QUEUES.TRANSCRIPTION_JOBS) private readonly queue: Queue,
  ) {}

  async requestTranscription(userId: string, mediaAssetId: string) {
    const transcription = await this.prisma.transcription.create({
      data: { userId, mediaAssetId, status: 'PENDING' },
    });
    await this.queue.add('transcribe', { transcriptionId: transcription.id });
    return transcription;
  }

  async findOne(userId: string, id: string) {
    const transcription = await this.prisma.transcription.findFirst({ where: { id, userId } });
    if (!transcription) throw new NotFoundException('Transcrição não encontrada');
    return transcription;
  }
}
