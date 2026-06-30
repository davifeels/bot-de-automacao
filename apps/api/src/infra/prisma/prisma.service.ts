import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { RequestContext } from '@common/context/request-context';

/**
 * Camada fina sobre o PrismaClient. A cada query, define a variável de sessão
 * usada pelas policies de Row Level Security do Postgres a partir do
 * companyId presente no RequestContext (defesa em profundidade — a aplicação
 * já filtra por companyId nos repositórios, RLS é a segunda camada).
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log: [
        { emit: 'event', level: 'warn' },
        { emit: 'event', level: 'error' },
      ],
    });
  }

  async onModuleInit() {
    await this.$connect();

    this.$use(async (params, next) => {
      const companyId = RequestContext.companyId;
      if (companyId) {
        await this.$executeRawUnsafe(`SET LOCAL app.current_company_id = '${companyId}'`);
      }
      return next(params);
    });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
