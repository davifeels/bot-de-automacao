import { Module } from '@nestjs/common';
import { AutomationsController } from './presentation/automations.controller';
import { AutomationsService } from './application/automations.service';
import { AutomationRunnerProcessor } from './application/automation-runner.processor';

@Module({
  controllers: [AutomationsController],
  providers: [AutomationsService, AutomationRunnerProcessor],
  exports: [AutomationsService],
})
export class AutomationsModule {}
