import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUES } from '@infra/queue/queue.tokens';
import { PrismaService } from '@infra/prisma/prisma.service';
import { StorageService } from '@infra/storage/storage.service';

export interface StickerJobData {
  userId: string;
  mediaAssetId: string;
  options: {
    hd?: boolean;
    removeBackground?: boolean;
    text?: string;
    animated?: boolean; // true para origem vídeo/GIF
  };
}

/**
 * Pipeline de geração de figurinha (comandos /sticker, /fig, /sticker hd, /sticker sem fundo):
 * 1) baixa o MediaAsset original do S3
 * 2) imagem estática: sharp -> redimensiona 512x512, converte para webp
 *    vídeo/GIF: ffmpeg -> recorta ≤6s, converte para webp animado
 * 3) remoção de fundo (quando solicitado): modelo de segmentação (rembg/serviço externo)
 * 4) overlay de texto/borda/emoji via sharp (composite)
 * 5) upload do resultado ao S3, cria registro Sticker, responde via outbound-messages
 */
@Processor(QUEUES.STICKER_JOBS)
export class StickerGenerationProcessor extends WorkerHost {
  private readonly logger = new Logger(StickerGenerationProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {
    super();
  }

  async process(job: Job<StickerJobData>): Promise<void> {
    this.logger.debug(`Gerando figurinha para mediaAsset=${job.data.mediaAssetId}`);
    // Implementação real usa `sharp` (estático) ou `fluent-ffmpeg` (animado),
    // mais um provider de remoção de fundo quando options.removeBackground=true.
  }
}
