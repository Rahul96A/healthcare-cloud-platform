import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { AppointmentService } from './appointment.service';
import { BookAppointmentDto, CancelDto, CreateAvailabilityDto, RescheduleDto, WaitlistDto } from './dto';
@ApiTags('appointments') @Controller() @UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class AppointmentController { constructor(private readonly appointments: AppointmentService) {}
  @Post('availability') @RequiresPermissions('admin:manage') createAvailability(@Req() req: Request, @Body() dto: CreateAvailabilityDto) { return this.appointments.createAvailability(tenantIdFromRequest(req as any), dto); }
  @Get('providers/:id/availability') @RequiresPermissions('patient:read') availability(@Req() req: Request, @Param('id') id: string, @Query('from') from: string, @Query('to') to: string) { return this.appointments.availability(tenantIdFromRequest(req as any), id, from, to); }
  @Post('appointments') @RequiresPermissions('patient:write') book(@Req() req: Request, @Body() dto: BookAppointmentDto) { return this.appointments.book(tenantIdFromRequest(req as any), dto); }
  @Get('appointments') @RequiresPermissions('patient:read') list(@Req() req: Request, @Query() query: any) { return this.appointments.list(tenantIdFromRequest(req as any), query); }
  @Patch('appointments/:id/reschedule') @RequiresPermissions('patient:write') reschedule(@Req() req: Request, @Param('id') id: string, @Body() dto: RescheduleDto) { return this.appointments.reschedule(tenantIdFromRequest(req as any), id, dto); }
  @Post('appointments/:id/cancel') @RequiresPermissions('patient:write') cancel(@Req() req: Request, @Param('id') id: string, @Body() dto: CancelDto) { return this.appointments.cancel(tenantIdFromRequest(req as any), id, dto); }
  @Post('appointments/:id/no-show') @RequiresPermissions('patient:write') noShow(@Req() req: Request, @Param('id') id: string) { return this.appointments.markNoShow(tenantIdFromRequest(req as any), id); }
  @Post('waitlist') @RequiresPermissions('patient:write') waitlist(@Req() req: Request, @Body() dto: WaitlistDto) { return this.appointments.waitlist(tenantIdFromRequest(req as any), dto); }
}
