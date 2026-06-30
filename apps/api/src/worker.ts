import { NestFactory } from '@nestjs/core';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { AppModule } from './app.module';

/**
 * Entrypoint dos workers BullMQ — processo separado da API HTTP (sem listen
 * em porta), escalado independentemente por fila (ver docs/architecture.md).
 * Os @Processor() de cada módulo são registrados automaticamente ao subir
 * o AppModule; este processo só existe para não competir por CPU/conexões
 * com o processo que atende requisições HTTP.
 */
async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule, { bufferLogs: true });
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));
}

bootstrap();
