import { Module } from '@nestjs/common';
import { TranscriptionController } from './presentation/transcription.controller';
import { TranscriptionService } from './application/transcription.service';
import { TranscriptionProcessor } from './application/transcription.processor';

@Module({
  controllers: [TranscriptionController],
  providers: [TranscriptionService, TranscriptionProcessor],
  exports: [TranscriptionService],
})
export class TranscriptionModule {}
