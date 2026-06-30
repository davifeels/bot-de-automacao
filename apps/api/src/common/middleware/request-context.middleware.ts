import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import { RequestContext } from '@common/context/request-context';

/**
 * Inicializa o RequestContext (AsyncLocalStorage) para toda request.
 * companyId/userId são preenchidos depois pelo JwtAuthGuard/TenantGuard
 * assim que o token é validado — aqui só garantimos requestId desde o início
 * para correlação de logs mesmo em rotas públicas (ex: webhook, login).
 */
@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const requestId = (req.headers['x-request-id'] as string) || randomUUID();
    res.setHeader('x-request-id', requestId);

    RequestContext.run({ requestId, companyId: null, userId: null }, () => next());
  }
}
