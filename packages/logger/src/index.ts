import pino, { Logger } from 'pino';
import { LoggerService } from '@nestjs/common';
import { getConfig } from '@hcloud/config';

export function createLogger(bindings: Record<string, unknown> = {}): Logger {
  const config = getConfig();
  return pino({
    name: config.SERVICE_NAME,
    level: process.env.LOG_LEVEL ?? (config.NODE_ENV === 'production' ? 'info' : 'debug'),
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'password',
        'token',
        'accessToken',
        'refreshToken',
        'ssn',
        'nationalId',
        'medicalRecordNumber',
        'phi',
      ],
      censor: '[REDACTED]',
    },
    base: { service: config.SERVICE_NAME, ...bindings },
    timestamp: pino.stdTimeFunctions.isoTime,
  });
}

export class NestPinoLogger implements LoggerService {
  private readonly logger = createLogger();
  log(message: unknown, context?: string): void { this.logger.info({ context }, String(message)); }
  error(message: unknown, trace?: string, context?: string): void { this.logger.error({ context, trace }, String(message)); }
  warn(message: unknown, context?: string): void { this.logger.warn({ context }, String(message)); }
  debug(message: unknown, context?: string): void { this.logger.debug({ context }, String(message)); }
  verbose(message: unknown, context?: string): void { this.logger.trace({ context }, String(message)); }
}
