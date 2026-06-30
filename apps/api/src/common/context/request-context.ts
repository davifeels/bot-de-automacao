import { AsyncLocalStorage } from 'node:async_hooks';

export interface RequestContextStore {
  requestId: string;
  companyId: string | null;
  userId: string | null;
}

/**
 * Propaga companyId/userId por toda a cadeia de chamadas de uma request
 * sem precisar passar parâmetro em cada service — usado pelo PrismaService
 * para aplicar o filtro multi-tenant (RLS via SET LOCAL) automaticamente.
 */
export class RequestContext {
  private static storage = new AsyncLocalStorage<RequestContextStore>();

  static run<T>(store: RequestContextStore, callback: () => T): T {
    return this.storage.run(store, callback);
  }

  static get(): RequestContextStore | undefined {
    return this.storage.getStore();
  }

  static get companyId(): string | null {
    return this.storage.getStore()?.companyId ?? null;
  }

  static get userId(): string | null {
    return this.storage.getStore()?.userId ?? null;
  }

  static get requestId(): string | undefined {
    return this.storage.getStore()?.requestId;
  }
}
