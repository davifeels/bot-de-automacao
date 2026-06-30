import { BullModule } from '@nestjs/bullmq';
import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QUEUES } from './queue.tokens';

@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get<string>('REDIS_HOST'),
          port: config.get<number>('REDIS_PORT'),
          password: config.get<string>('REDIS_PASSWORD') || undefined,
        },
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: 'exponential', delay: 2000 },
          removeOnComplete: 1000,
          removeOnFail: 5000,
        },
      }),
    }),
    BullModule.registerQueue(
      { name: QUEUES.INBOUND_MESSAGES },
      { name: QUEUES.OUTBOUND_MESSAGES },
      { name: QUEUES.AI_JOBS },
      { name: QUEUES.STICKER_JOBS },
      { name: QUEUES.TRANSCRIPTION_JOBS },
      { name: QUEUES.REMINDERS },
      { name: QUEUES.AUTOMATIONS },
    ),
  ],
  exports: [BullModule],
})
export class QueueModule {}
