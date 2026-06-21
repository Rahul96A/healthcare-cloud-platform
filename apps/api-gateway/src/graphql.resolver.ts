import { Args, Context, Query, Resolver } from '@nestjs/graphql';
import { GatewayService } from './gateway.service';
@Resolver()
export class GatewayResolver { constructor(private readonly gateway: GatewayService) {}
  @Query(() => String) health(): string { return JSON.stringify(this.gateway.health()); }
  @Query(() => String) async patient360(@Args('patientId') patientId: string, @Context() ctx: any): Promise<string> { return JSON.stringify(await this.gateway.patient360(ctx.req.headers['x-tenant-id'], patientId)); }
  @Query(() => String) async executiveDashboard(@Context() ctx: any): Promise<string> { return JSON.stringify(await this.gateway.executiveDashboard(ctx.req.headers['x-tenant-id'])); }
  @Query(() => String) async clinicalSearch(@Args('query') query: string, @Context() ctx: any): Promise<string> { return JSON.stringify(await this.gateway.clinicalSearch(ctx.req.headers['x-tenant-id'], query)); }
}
