import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { PharmacyService } from './pharmacy.service';
@ApiTags('pharmacy') @Controller('pharmacy') @UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class PharmacyController { constructor(private readonly pharmacy: PharmacyService) {}
  @Get('drugs') @RequiresPermissions('ehr:read') drugs(@Req() req: Request, @Query('search') search?: string) { return this.pharmacy.drugs(tenantIdFromRequest(req as any), search); }
  @Post('drugs') @RequiresPermissions('admin:manage') createDrug(@Req() req: Request, @Body() dto: any) { return this.pharmacy.createDrug(tenantIdFromRequest(req as any), dto); }
  @Get('inventory') @RequiresPermissions('ehr:read') inventory(@Req() req: Request, @Query('facilityId') facilityId?: string) { return this.pharmacy.inventory(tenantIdFromRequest(req as any), facilityId); }
  @Post('inventory') @RequiresPermissions('admin:manage') stock(@Req() req: Request, @Body() dto: any) { return this.pharmacy.stock(tenantIdFromRequest(req as any), dto); }
  @Post('prescriptions/:id/refills') @RequiresPermissions('ehr:write') refill(@Req() req: Request, @Param('id') id: string) { return this.pharmacy.refill(tenantIdFromRequest(req as any), id); }
  @Post('dispense-events') @RequiresPermissions('ehr:write') dispense(@Req() req: Request, @Body() dto: any) { return this.pharmacy.dispense(tenantIdFromRequest(req as any), dto); }
  @Post('adherence-events') @RequiresPermissions('ehr:write') adherence(@Req() req: Request, @Body() dto: any) { return this.pharmacy.adherence(tenantIdFromRequest(req as any), dto); }
}
