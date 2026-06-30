import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { AuditLogController } from './audit-log.controller';

@Module({ controllers: [DashboardController, AuditLogController] })
export class DashboardModule {}
