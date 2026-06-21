import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from '@hcloud/database';
import { TenantContextMiddleware } from '@hcloud/tenant-context';
import { JwtAuthGuard, RbacGuard, TenantGuard } from '@hcloud/security';
import { EhrController } from './ehr.controller';
import { EhrService } from './ehr.service';
@Module({ imports: [DatabaseModule, ThrottlerModule.forRoot([{ ttl: 60000, limit: 300 }])], controllers: [EhrController], providers: [EhrService, Reflector, JwtAuthGuard, TenantGuard, RbacGuard] })
export class AppModule implements NestModule { configure(consumer: MiddlewareConsumer) { consumer.apply(TenantContextMiddleware).forRoutes('*'); } }
