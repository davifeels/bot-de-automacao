import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WinstonModule, utilities } from 'nest-winston';
import * as winston from 'winston';
import LokiTransport from 'winston-loki';

@Module({
  imports: [
    WinstonModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const lokiUrl = config.get<string>('LOKI_URL');

        return {
          level: config.get<string>('LOG_LEVEL') ?? 'info',
          transports: [
            new winston.transports.Console({
              format: winston.format.combine(
                winston.format.timestamp(),
                utilities.format.nestLike('WhatsappIA', { prettyPrint: true }),
              ),
            }),
            ...(lokiUrl
              ? [
                  new LokiTransport({
                    host: lokiUrl,
                    labels: { app: 'whatsapp-ia-api' },
                    json: true,
                    format: winston.format.json(),
                  }),
                ]
              : []),
          ],
        };
      },
    }),
  ],
  exports: [WinstonModule],
})
export class LoggerModule {}
