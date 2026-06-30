import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';

export interface PaginatedResult<T> {
  data: T[];
  meta: { total: number; page: number; pageSize: number };
}

function isPaginated<T>(value: unknown): value is PaginatedResult<T> {
  return typeof value === 'object' && value !== null && 'data' in value && 'meta' in value;
}

/** Padroniza o envelope de resposta sem forçar todo controller a montá-lo manualmente. */
@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((payload) => {
        if (isPaginated(payload)) return payload;
        return { data: payload };
      }),
    );
  }
}
