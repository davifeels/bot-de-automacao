import { Module } from '@nestjs/common';
import { RemindersController } from './presentation/reminders.controller';
import { RemindersService } from './application/reminders.service';
import { ReminderDispatchProcessor } from './application/reminder-dispatch.processor';

@Module({
  controllers: [RemindersController],
  providers: [RemindersService, ReminderDispatchProcessor],
  exports: [RemindersService],
})
export class RemindersModule {}
