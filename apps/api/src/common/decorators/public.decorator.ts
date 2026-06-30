import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/** Marca uma rota como isenta de autenticação JWT (ex: login, webhook do WhatsApp). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
