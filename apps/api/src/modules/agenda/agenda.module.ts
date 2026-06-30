import { Module } from '@nestjs/common';
import { EventsController } from './presentation/events.controller';
import { EventsService } from './application/events.service';

@Module({
  controllers: [EventsController],
  providers: [EventsService],
  exports: [EventsService],
})
export class AgendaModule {}
