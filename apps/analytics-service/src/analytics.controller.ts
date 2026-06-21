import { Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { AnalyticsService } from './analytics.service';
@ApiTags('analytics') @Controller('analytics') @UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class AnalyticsController { constructor(private readonly analytics: AnalyticsService) {}
  @Get('executive') @RequiresPermissions('audit:read') executive(@Req() req: Request) { return this.analytics.executive(tenantIdFromRequest(req as any)); }
  @Get('patients') @RequiresPermissions('audit:read') patient(@Req() req: Request) { return this.analytics.patient(tenantIdFromRequest(req as any)); }
  @Get('revenue') @RequiresPermissions('audit:read') revenue(@Req() req: Request) { return this.analytics.revenue(tenantIdFromRequest(req as any)); }
  @Get('operations') @RequiresPermissions('audit:read') operations(@Req() req: Request) { return this.analytics.operations(tenantIdFromRequest(req as any)); }
  @Get('clinical') @RequiresPermissions('audit:read') clinical(@Req() req: Request) { return this.analytics.clinical(tenantIdFromRequest(req as any)); }
  @Post('refresh') @RequiresPermissions('admin:manage') refresh() { return this.analytics.refresh(); }
}
