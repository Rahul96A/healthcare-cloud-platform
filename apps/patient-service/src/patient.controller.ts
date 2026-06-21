import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { PatientService } from './patient.service';
import { AddAllergyDto, AddEmergencyContactDto, AddHistoryDto, AddVitalDto, RegisterPatientDto, UpdatePatientDto } from './dto';

@ApiTags('patients')
@ApiBearerAuth()
@Controller('patients')
@UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class PatientController {
  constructor(private readonly patients: PatientService) {}
  @Post() @RequiresPermissions('patient:write') register(@Req() req: Request, @Body() dto: RegisterPatientDto) { return this.patients.register(tenantIdFromRequest(req as any), dto); }
  @Get() @RequiresPermissions('patient:read') list(@Req() req: Request, @Query() query: any) { return this.patients.list(tenantIdFromRequest(req as any), query); }
  @Get(':id') @RequiresPermissions('patient:read') get(@Req() req: Request, @Param('id') id: string) { return this.patients.get(tenantIdFromRequest(req as any), id); }
  @Patch(':id') @RequiresPermissions('patient:write') update(@Req() req: Request, @Param('id') id: string, @Body() dto: UpdatePatientDto) { return this.patients.update(tenantIdFromRequest(req as any), id, dto); }
  @Get(':id/360') @RequiresPermissions('patient:read') patient360(@Req() req: Request, @Param('id') id: string) { return this.patients.patient360(tenantIdFromRequest(req as any), id); }
  @Get(':id/timeline') @RequiresPermissions('patient:read') timeline(@Req() req: Request, @Param('id') id: string) { return this.patients.timeline(tenantIdFromRequest(req as any), id); }
  @Get(':id/audit') @RequiresPermissions('audit:read') audit(@Req() req: Request, @Param('id') id: string) { return this.patients.audit(tenantIdFromRequest(req as any), id); }
  @Post(':id/vitals') @RequiresPermissions('patient:write') vital(@Req() req: Request, @Param('id') id: string, @Body() dto: AddVitalDto) { return this.patients.addVital(tenantIdFromRequest(req as any), id, dto); }
  @Post(':id/allergies') @RequiresPermissions('ehr:write') allergy(@Req() req: Request, @Param('id') id: string, @Body() dto: AddAllergyDto) { return this.patients.addAllergy(tenantIdFromRequest(req as any), id, dto); }
  @Post(':id/medical-history') @RequiresPermissions('ehr:write') history(@Req() req: Request, @Param('id') id: string, @Body() dto: AddHistoryDto) { return this.patients.addMedicalHistory(tenantIdFromRequest(req as any), id, dto); }
  @Post(':id/emergency-contacts') @RequiresPermissions('patient:write') contact(@Req() req: Request, @Param('id') id: string, @Body() dto: AddEmergencyContactDto) { return this.patients.addEmergencyContact(tenantIdFromRequest(req as any), id, dto); }
}
