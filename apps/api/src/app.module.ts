import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrometheusModule } from '@willsoto/nestjs-prometheus';

import { validateEnv } from '@infra/config/env.validation';
import { PrismaModule } from '@infra/prisma/prisma.module';
import { RedisModule } from '@infra/redis/redis.module';
import { QueueModule } from '@infra/queue/queue.module';
import { CryptoModule } from '@infra/crypto/crypto.module';
import { StorageModule } from '@infra/storage/storage.module';
import { LoggerModule } from '@infra/logger/logger.module';

import { RequestContextMiddleware } from '@common/middleware/request-context.middleware';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { RolesGuard } from '@common/guards/roles.guard';

import { AuthModule } from '@modules/auth/auth.module';
import { CompaniesModule } from '@modules/companies/companies.module';
import { UsersModule } from '@modules/users/users.module';
import { WhatsappModule } from '@modules/whatsapp/whatsapp.module';
import { AgendaModule } from '@modules/agenda/agenda.module';
import { RemindersModule } from '@modules/reminders/reminders.module';
import { TasksModule } from '@modules/tasks/tasks.module';
import { FinanceModule } from '@modules/finance/finance.module';
import { TranscriptionModule } from '@modules/transcription/transcription.module';
import { AiModule } from '@modules/ai/ai.module';
import { NotesModule } from '@modules/notes/notes.module';
import { CrmModule } from '@modules/crm/crm.module';
import { StickersModule } from '@modules/stickers/stickers.module';
import { AutomationsModule } from '@modules/automations/automations.module';
import { HealthModule } from '@modules/health/health.module';
import { DashboardModule } from '@modules/dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    PrometheusModule.register({ path: '/metrics' }),
    LoggerModule,
    PrismaModule,
    RedisModule,
    QueueModule,
    CryptoModule,
    StorageModule,

    AuthModule,
    CompaniesModule,
    UsersModule,
    WhatsappModule,
    AgendaModule,
    RemindersModule,
    TasksModule,
    FinanceModule,
    TranscriptionModule,
    AiModule,
    NotesModule,
    CrmModule,
    StickersModule,
    AutomationsModule,
    HealthModule,
    DashboardModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestContextMiddleware).forRoutes('*');
  }
}
