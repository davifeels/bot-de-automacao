import { Module } from '@nestjs/common';
import { CompaniesController } from './presentation/companies.controller';
import { CompaniesService } from './application/companies.service';

@Module({
  controllers: [CompaniesController],
  providers: [CompaniesService],
  exports: [CompaniesService],
})
export class CompaniesModule {}
