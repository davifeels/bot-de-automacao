import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '@common/decorators/public.decorator';
import { RequestContext } from '@common/context/request-context';

/**
 * Valida o JWT de acesso (estratégia 'jwt' do passport) e, em caso de sucesso,
 * popula o RequestContext com companyId/userId para o restante da request
 * (consumido pelo PrismaService para aplicar o filtro multi-tenant).
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    return super.canActivate(context);
  }

  handleRequest<TUser = any>(err: any, user: TUser, info: any): TUser {
    if (err || !user) {
      throw err || new Error('Não autenticado');
    }

    const store = RequestContext.get();
    if (store) {
      store.companyId = (user as any).companyId;
      store.userId = (user as any).id;
    }

    return user;
  }
}
