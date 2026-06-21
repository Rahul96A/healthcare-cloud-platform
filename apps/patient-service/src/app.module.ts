import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from '@hcloud/database';
import { TenantContextMiddleware } from '@hcloud/tenant-context';
import { EventStoreRepository } from '@hcloud/event-store';
import { JwtAuthGuard, RbacGuard, TenantGuard } from '@hcloud/security';
import { PatientController } from './patient.controller';
import { PatientService } from './patient.service';

@Module({ imports: [DatabaseModule, ThrottlerModule.forRoot([{ ttl: 60000, limit: 300 }])], controllers: [PatientController], providers: [PatientService, EventStoreRepository, Reflector, JwtAuthGuard, TenantGuard, RbacGuard] })
export class AppModule implements NestModule { configure(consumer: MiddlewareConsumer) { consumer.apply(TenantContextMiddleware).forRoutes('*'); } }
