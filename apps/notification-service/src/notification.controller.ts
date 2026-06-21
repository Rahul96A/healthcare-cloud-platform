import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { NotificationService } from './notification.service';
@ApiTags('notifications') @Controller('notifications') @UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class NotificationController { constructor(private readonly service: NotificationService) {}
  @Post() @RequiresPermissions('admin:manage') create(@Req() req: Request, @Body() dto: Record<string, unknown>) { return this.service.create(tenantIdFromRequest(req as any), dto); }
  @Get() @RequiresPermissions('admin:manage') list(@Req() req: Request, @Query() query: any) { return this.service.list(tenantIdFromRequest(req as any), query); }
  @Get(':id') @RequiresPermissions('admin:manage') get(@Req() req: Request, @Param('id') id: string) { return this.service.get(tenantIdFromRequest(req as any), id); }
  @Patch(':id') @RequiresPermissions('admin:manage') update(@Req() req: Request, @Param('id') id: string, @Body() dto: Record<string, unknown>) { return this.service.update(tenantIdFromRequest(req as any), id, dto); }
  @Delete(':id') @RequiresPermissions('admin:manage') remove(@Req() req: Request, @Param('id') id: string) { return this.service.delete(tenantIdFromRequest(req as any), id); }
}
