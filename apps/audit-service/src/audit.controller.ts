import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { AuditService } from './audit.service';
@ApiTags('audit') @Controller('audit') @UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class AuditController { constructor(private readonly audit: AuditService) {}
  @Get('logs') @RequiresPermissions('audit:read') logs(@Req() req: Request, @Query() query: any) { return this.audit.logs(tenantIdFromRequest(req as any), query); }
  @Get('phi-access') @RequiresPermissions('audit:read') phi(@Req() req: Request, @Query() query: any) { return this.audit.phi(tenantIdFromRequest(req as any), query); }
  @Get('security/events') @RequiresPermissions('security:read') security(@Req() req: Request) { return this.audit.security(tenantIdFromRequest(req as any)); }
  @Post('security/events') @RequiresPermissions('security:read') event(@Req() req: Request, @Body() dto: any) { return this.audit.createSecurityEvent(tenantIdFromRequest(req as any), dto); }
}
