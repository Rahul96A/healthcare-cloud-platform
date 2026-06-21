import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresRoles, TenantGuard } from '@hcloud/security';
import { TenantService } from './tenant.service';
@ApiTags('tenants') @Controller('tenants') @UseGuards(JwtAuthGuard, TenantGuard, RbacGuard)
export class TenantController { constructor(private readonly tenants: TenantService) {}
  @Post() @RequiresRoles('SUPER_ADMIN') provision(@Body() dto: any) { return this.tenants.provision(dto); }
  @Get() @RequiresRoles('SUPER_ADMIN') list() { return this.tenants.list(); }
  @Get(':id') @RequiresRoles('SUPER_ADMIN') get(@Param('id') id: string) { return this.tenants.get(id); }
  @Patch(':id') @RequiresRoles('SUPER_ADMIN') update(@Param('id') id: string, @Body() dto: any) { return this.tenants.update(id, dto); }
  @Post(':id/domains') @RequiresRoles('SUPER_ADMIN') domain(@Param('id') id: string, @Body('domain') domain: string) { return this.tenants.addDomain(id, domain); }
  @Post(':id/features/:feature') @RequiresRoles('SUPER_ADMIN') feature(@Param('id') id: string, @Param('feature') feature: string, @Body() dto: any) { return this.tenants.setFeature(id, feature, dto.enabled, dto.config ?? {}); }
}
