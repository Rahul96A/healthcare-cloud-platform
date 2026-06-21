import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { InsuranceService } from './insurance.service';
@ApiTags('insurance') @Controller('insurance') @UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class InsuranceController { constructor(private readonly insurance: InsuranceService) {}
  @Post('payers') @RequiresPermissions('admin:manage') payer(@Req() req: Request, @Body() dto: any) { return this.insurance.createPayer(tenantIdFromRequest(req as any), dto); }
  @Post('policies') @RequiresPermissions('billing:write') policy(@Req() req: Request, @Body() dto: any) { return this.insurance.createPolicy(tenantIdFromRequest(req as any), dto); }
  @Post('patient-policies') @RequiresPermissions('billing:write') patientPolicy(@Req() req: Request, @Body() dto: any) { return this.insurance.attachPolicy(tenantIdFromRequest(req as any), dto); }
  @Post('eligibility/checks') @RequiresPermissions('billing:write') eligibility(@Req() req: Request, @Body() dto: any) { return this.insurance.eligibility(tenantIdFromRequest(req as any), dto); }
  @Post('authorizations') @RequiresPermissions('billing:write') authorization(@Req() req: Request, @Body() dto: any) { return this.insurance.authorization(tenantIdFromRequest(req as any), dto); }
  @Post('claims') @RequiresPermissions('claim:submit') claim(@Req() req: Request, @Body() dto: any) { return this.insurance.claim(tenantIdFromRequest(req as any), dto); }
  @Get('claims') @RequiresPermissions('billing:write') claims(@Req() req: Request) { return this.insurance.claims(tenantIdFromRequest(req as any)); }
  @Get('claims/:id/status') @RequiresPermissions('billing:write') status(@Req() req: Request, @Param('id') id: string) { return this.insurance.status(tenantIdFromRequest(req as any), id); }
}
