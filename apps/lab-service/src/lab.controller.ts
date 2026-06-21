import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { LabService } from './lab.service';
@ApiTags('lab') @Controller('lab') @UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class LabController { constructor(private readonly lab: LabService) {}
  @Get('tests') @RequiresPermissions('ehr:read') tests(@Req() req: Request) { return this.lab.tests(tenantIdFromRequest(req as any)); }
  @Post('tests') @RequiresPermissions('admin:manage') createTest(@Req() req: Request, @Body() dto: any) { return this.lab.createTest(tenantIdFromRequest(req as any), dto); }
  @Get('orders') @RequiresPermissions('ehr:read') orders(@Req() req: Request, @Query('patientId') patientId?: string) { return this.lab.orders(tenantIdFromRequest(req as any), patientId); }
  @Post('orders') @RequiresPermissions('ehr:write') order(@Req() req: Request, @Body() dto: any) { return this.lab.order(tenantIdFromRequest(req as any), dto); }
  @Post('samples') @RequiresPermissions('ehr:write') sample(@Req() req: Request, @Body() dto: any) { return this.lab.sample(tenantIdFromRequest(req as any), dto); }
  @Post('results') @RequiresPermissions('ehr:write') result(@Req() req: Request, @Body() dto: any) { return this.lab.result(tenantIdFromRequest(req as any), dto); }
  @Post('results/:id/approve') @RequiresPermissions('lab:approve') approve(@Req() req: Request, @Param('id') id: string, @Body() dto: any) { return this.lab.approve(tenantIdFromRequest(req as any), id, dto); }
}
