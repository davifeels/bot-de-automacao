import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUES } from '@infra/queue/queue.tokens';
import { PrismaService } from '@infra/prisma/prisma.service';

interface TranscribeJobData {
  transcriptionId: string;
}

/**
 * 1) baixa o áudio (MediaAsset) do S3
 * 2) envia para o provider de Speech-to-Text (Whisper API)
 * 3) com o texto bruto, chama o LLM para: resumo, tópicos, extração de tarefas
 * 4) persiste tudo e responde ao usuário via outbound-messages
 */
@Processor(QUEUES.TRANSCRIPTION_JOBS)
export class TranscriptionProcessor extends WorkerHost {
  private readonly logger = new Logger(TranscriptionProcessor.name);

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job<TranscribeJobData>): Promise<void> {
    await this.prisma.transcription.update({
      where: { id: job.data.transcriptionId },
      data: { status: 'PROCESSING' },
    });

    this.logger.debug(`Transcrevendo ${job.data.transcriptionId}`);
    // STT -> texto bruto -> LLM (resumo, tópicos, tarefas) -> persistir -> status COMPLETED
  }
}
