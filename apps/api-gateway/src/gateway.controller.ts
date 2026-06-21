import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { GatewayService } from './gateway.service';
@ApiTags('gateway') @Controller() @UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class GatewayController { constructor(private readonly gateway: GatewayService) {}
  @Get('health') health() { return this.gateway.health(); }
  @Get('patients/:id/360') @RequiresPermissions('patient:read') patient360(@Req() req: Request, @Param('id') id: string) { return this.gateway.patient360(tenantIdFromRequest(req as any), id); }
  @Get('analytics/executive') @RequiresPermissions('audit:read') executive(@Req() req: Request) { return this.gateway.executiveDashboard(tenantIdFromRequest(req as any)); }
  @Get('clinical-search') @RequiresPermissions('ehr:read') search(@Req() req: Request, @Query('q') q: string) { return this.gateway.clinicalSearch(tenantIdFromRequest(req as any), q); }
  @Get('fhir/r4/:resource') @RequiresPermissions('ehr:read') fhir(@Req() req: Request, @Param('resource') resource: string) { return this.gateway.fhir(tenantIdFromRequest(req as any), resource); }
}
