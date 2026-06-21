import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { DatabaseModule } from '@hcloud/database';
import { TenantContextMiddleware } from '@hcloud/tenant-context';
import { JwtAuthGuard, RbacGuard, TenantGuard } from '@hcloud/security';
import { GatewayController } from './gateway.controller';
import { GatewayResolver } from './graphql.resolver';
import { GatewayService } from './gateway.service';
@Module({ imports: [DatabaseModule, GraphQLModule.forRoot<ApolloDriverConfig>({ driver: ApolloDriver, autoSchemaFile: true, playground: process.env.NODE_ENV !== 'production' })], controllers: [GatewayController], providers: [GatewayService, GatewayResolver, Reflector, JwtAuthGuard, TenantGuard, RbacGuard] })
export class AppModule implements NestModule { configure(consumer: MiddlewareConsumer) { consumer.apply(TenantContextMiddleware).forRoutes('*'); } }
