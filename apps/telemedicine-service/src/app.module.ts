import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DatabaseModule } from '@hcloud/database';
import { TenantContextMiddleware } from '@hcloud/tenant-context';
import { JwtAuthGuard, RbacGuard, TenantGuard } from '@hcloud/security';
import { TelemedicineController } from './telemedicine.controller';
import { TelemedicineGateway } from './telemedicine.gateway';
import { TelemedicineService } from './telemedicine.service';
@Module({ imports: [DatabaseModule], controllers: [TelemedicineController], providers: [TelemedicineService, TelemedicineGateway, Reflector, JwtAuthGuard, TenantGuard, RbacGuard] })
export class AppModule implements NestModule { configure(consumer: MiddlewareConsumer) { consumer.apply(TenantContextMiddleware).forRoutes('*'); } }
