import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { BillingService } from './billing.service';
@ApiTags('billing') @Controller('billing') @UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class BillingController { constructor(private readonly billing: BillingService) {}
  @Get('service-codes') @RequiresPermissions('billing:write') serviceCodes(@Req() req: Request) { return this.billing.serviceCodes(tenantIdFromRequest(req as any)); }
  @Post('service-codes') @RequiresPermissions('billing:write') createServiceCode(@Req() req: Request, @Body() dto: any) { return this.billing.createServiceCode(tenantIdFromRequest(req as any), dto); }
  @Get('invoices') @RequiresPermissions('billing:write') invoices(@Req() req: Request, @Query('patientId') patientId?: string) { return this.billing.invoices(tenantIdFromRequest(req as any), patientId); }
  @Post('invoices') @RequiresPermissions('billing:write') invoice(@Req() req: Request, @Body() dto: any) { return this.billing.createInvoice(tenantIdFromRequest(req as any), dto); }
  @Post('payments') @RequiresPermissions('billing:write') payment(@Req() req: Request, @Body() dto: any) { return this.billing.capturePayment(tenantIdFromRequest(req as any), dto); }
  @Post('refunds') @RequiresPermissions('billing:write') refund(@Req() req: Request, @Body() dto: any) { return this.billing.refund(tenantIdFromRequest(req as any), dto); }
  @Get('revenue/reports') @RequiresPermissions('billing:write') revenue(@Req() req: Request) { return this.billing.revenue(tenantIdFromRequest(req as any)); }
}
