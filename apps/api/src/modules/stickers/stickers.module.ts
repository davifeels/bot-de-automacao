import { Module } from '@nestjs/common';
import { StickerPacksController } from './presentation/sticker-packs.controller';
import { StickerPacksService } from './application/sticker-packs.service';
import { StickerGenerationProcessor } from './application/sticker-generation.processor';

@Module({
  controllers: [StickerPacksController],
  providers: [StickerPacksService, StickerGenerationProcessor],
  exports: [StickerPacksService],
})
export class StickersModule {}
