import 'reflect-metadata';
import helmet from 'helmet';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { getConfig } from '@hcloud/config';
import { NestPinoLogger } from '@hcloud/logger';
import { startTelemetry } from '@hcloud/telemetry';

async function bootstrap() {
  process.env.SERVICE_NAME = process.env.SERVICE_NAME ?? 'telemedicine-service';
  startTelemetry();
  const config = getConfig();
  const app = await NestFactory.create(AppModule, { logger: new NestPinoLogger() });
  app.use(helmet());
  app.enableCors({ origin: config.CORS_ORIGINS.split(','), credentials: true });
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidUnknownValues: false }));
  const swagger = new DocumentBuilder()
    .setTitle('telemedicine-service')
    .setDescription('Healthcare Cloud Platform telemedicine-service API')
    .setVersion('1.0.0')
    .addBearerAuth()
    .addApiKey({ type: 'apiKey', name: 'x-tenant-id', in: 'header' }, 'tenant')
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swagger));
  await app.listen(Number(process.env.PORT ?? config.PORT));
}
bootstrap();
