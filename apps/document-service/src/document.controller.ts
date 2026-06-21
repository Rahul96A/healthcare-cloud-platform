import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { DocumentService } from './document.service';
@ApiTags('documents') @Controller('documents') @UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class DocumentController { constructor(private readonly documents: DocumentService) {}
  @Post('upload-url') @RequiresPermissions('patient:write') upload(@Req() req: Request, @Body() dto: any) { return this.documents.createUploadUrl(tenantIdFromRequest(req as any), dto); }
  @Get() @RequiresPermissions('patient:read') list(@Req() req: Request, @Query('patientId') patientId?: string) { return this.documents.documents(tenantIdFromRequest(req as any), patientId); }
  @Get(':id/download-url') @RequiresPermissions('patient:read') download(@Req() req: Request, @Param('id') id: string) { return this.documents.downloadUrl(tenantIdFromRequest(req as any), id); }
  @Post(':id/ocr') @RequiresPermissions('patient:write') ocr(@Req() req: Request, @Param('id') id: string, @Body() dto: any) { return this.documents.markOcrComplete(tenantIdFromRequest(req as any), id, dto); }
  @Post(':id/classify') @RequiresPermissions('patient:write') classify(@Req() req: Request, @Param('id') id: string, @Body() dto: any) { return this.documents.classify(tenantIdFromRequest(req as any), id, dto); }
}
