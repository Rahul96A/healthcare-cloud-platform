import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DatabaseModule } from '@hcloud/database';
import { TenantContextMiddleware } from '@hcloud/tenant-context';
import { JwtAuthGuard, RbacGuard, TenantGuard } from '@hcloud/security';
import { AppointmentController } from './appointment.controller';
import { AppointmentService } from './appointment.service';
@Module({ imports: [DatabaseModule], controllers: [AppointmentController], providers: [AppointmentService, Reflector, JwtAuthGuard, TenantGuard, RbacGuard] })
export class AppModule implements NestModule { configure(consumer: MiddlewareConsumer) { consumer.apply(TenantContextMiddleware).forRoutes('*'); } }
