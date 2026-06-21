import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { EhrService } from './ehr.service';
import { AddDiagnosisDto, CreateCarePlanDto, CreateClinicalNoteDto, CreateEncounterDto, CreatePrescriptionDto, CreateSoapNoteDto } from './dto';
@ApiTags('ehr') @ApiBearerAuth() @Controller() @UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class EhrController {
  constructor(private readonly ehr: EhrService) {}
  @Post('encounters') @RequiresPermissions('ehr:write') createEncounter(@Req() req: Request, @Body() dto: CreateEncounterDto) { return this.ehr.createEncounter(tenantIdFromRequest(req as any), dto); }
  @Get('encounters') @RequiresPermissions('ehr:read') listEncounters(@Req() req: Request, @Query('patientId') patientId?: string) { return this.ehr.listEncounters(tenantIdFromRequest(req as any), patientId); }
  @Post('encounters/:id/close') @RequiresPermissions('ehr:write') close(@Req() req: Request, @Param('id') id: string) { return this.ehr.closeEncounter(tenantIdFromRequest(req as any), id); }
  @Post('encounters/:id/diagnoses') @RequiresPermissions('ehr:write') diagnosis(@Req() req: Request, @Param('id') id: string, @Body() dto: AddDiagnosisDto) { return this.ehr.addDiagnosis(tenantIdFromRequest(req as any), id, dto); }
  @Post('notes') @RequiresPermissions('ehr:write') note(@Req() req: Request, @Body() dto: CreateClinicalNoteDto) { return this.ehr.createNote(tenantIdFromRequest(req as any), dto); }
  @Post('notes/soap') @RequiresPermissions('ehr:write') soap(@Req() req: Request, @Body() dto: CreateSoapNoteDto) { return this.ehr.createSoap(tenantIdFromRequest(req as any), dto); }
  @Post('notes/:id/sign') @RequiresPermissions('ehr:write') sign(@Req() req: Request, @Param('id') id: string) { return this.ehr.signNote(tenantIdFromRequest(req as any), id); }
  @Get('notes/:id/versions') @RequiresPermissions('ehr:read') versions(@Req() req: Request, @Param('id') id: string) { return this.ehr.noteVersions(tenantIdFromRequest(req as any), id); }
  @Post('prescriptions') @RequiresPermissions('prescription:sign') prescription(@Req() req: Request, @Body() dto: CreatePrescriptionDto) { return this.ehr.createPrescription(tenantIdFromRequest(req as any), dto); }
  @Post('care-plans') @RequiresPermissions('ehr:write') carePlan(@Req() req: Request, @Body() dto: CreateCarePlanDto) { return this.ehr.createCarePlan(tenantIdFromRequest(req as any), dto); }
  @Get('patients/:patientId/ehr') @RequiresPermissions('ehr:read') record(@Req() req: Request, @Param('patientId') patientId: string) { return this.ehr.patientRecord(tenantIdFromRequest(req as any), patientId); }
}
