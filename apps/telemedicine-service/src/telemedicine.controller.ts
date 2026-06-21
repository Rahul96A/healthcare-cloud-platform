import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { TelemedicineService } from './telemedicine.service';
@ApiTags('telemedicine') @Controller('telemedicine') @UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class TelemedicineController { constructor(private readonly telemedicine: TelemedicineService) {}
  @Post('sessions') @RequiresPermissions('patient:write') create(@Req() req: Request, @Body() dto: any) { return this.telemedicine.createSession(tenantIdFromRequest(req as any), dto); }
  @Get('sessions/:id/token') @RequiresPermissions('patient:read') token(@Req() req: Request, @Param('id') id: string) { return this.telemedicine.token(tenantIdFromRequest(req as any), id, (req as any).headers['x-user-id'] ?? 'anonymous'); }
  @Post('sessions/:id/start') @RequiresPermissions('patient:write') start(@Req() req: Request, @Param('id') id: string) { return this.telemedicine.start(tenantIdFromRequest(req as any), id); }
  @Post('sessions/:id/complete') @RequiresPermissions('patient:write') complete(@Req() req: Request, @Param('id') id: string, @Body('summary') summary?: string) { return this.telemedicine.complete(tenantIdFromRequest(req as any), id, summary); }
  @Post('recordings') @RequiresPermissions('patient:write') recording(@Req() req: Request, @Body() dto: any) { return this.telemedicine.recording(tenantIdFromRequest(req as any), dto); }
}
