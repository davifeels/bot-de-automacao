import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface AuthenticatedUser {
  id: string;
  companyId: string;
  role: string;
  phoneNumber: string;
}

/** Extrai o usuário autenticado (populado pelo JwtAuthGuard) da request. */
export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext): AuthenticatedUser => {
  const request = ctx.switchToHttp().getRequest();
  return request.user;
});
