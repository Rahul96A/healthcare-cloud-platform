import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { AiService } from './ai.service';
@ApiTags('ai') @Controller('ai') @UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class AiController { constructor(private readonly ai: AiService) {}
  @Post('copilot/chat') @RequiresPermissions('ai:clinical') copilot(@Req() req: Request, @Body() dto: any) { return this.ai.copilot(tenantIdFromRequest(req as any), dto); }
  @Post('notes/soap') @RequiresPermissions('ai:clinical') soap(@Req() req: Request, @Body() dto: any) { return this.ai.generateSoap(tenantIdFromRequest(req as any), dto); }
  @Post('prescriptions/extract') @RequiresPermissions('ai:clinical') rx(@Req() req: Request, @Body() dto: any) { return this.ai.extractPrescription(tenantIdFromRequest(req as any), dto); }
  @Post('risk/readmission') @RequiresPermissions('ai:clinical') risk(@Req() req: Request, @Body() dto: any) { return this.ai.risk(tenantIdFromRequest(req as any), dto); }
  @Post('risk/no-show') @RequiresPermissions('ai:clinical') noShow(@Req() req: Request, @Body() dto: any) { return this.ai.noShow(tenantIdFromRequest(req as any), dto); }
}
