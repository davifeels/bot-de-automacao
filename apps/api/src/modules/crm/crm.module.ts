import { Module } from '@nestjs/common';
import { CrmController } from './presentation/crm.controller';
import { CrmService } from './application/crm.service';

@Module({
  controllers: [CrmController],
  providers: [CrmService],
  exports: [CrmService],
})
export class CrmModule {}
