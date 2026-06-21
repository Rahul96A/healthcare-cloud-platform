import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DatabaseModule } from '@hcloud/database';
import { TenantContextMiddleware } from '@hcloud/tenant-context';
import { JwtAuthGuard, RbacGuard, TenantGuard } from '@hcloud/security';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
@Module({ imports: [DatabaseModule], controllers: [AiController], providers: [AiService, Reflector, JwtAuthGuard, TenantGuard, RbacGuard] })
export class AppModule implements NestModule { configure(consumer: MiddlewareConsumer) { consumer.apply(TenantContextMiddleware).forRoutes('*'); } }
