import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RbacGuard, RequiresPermissions, TenantGuard } from '@hcloud/security';
import { tenantIdFromRequest } from '@hcloud/tenant-context';
import { IdentityService } from './identity.service';
import { AssignRoleDto, CreateRoleDto, CreateUserDto, LoginDto, SsoConnectionDto, VerifyMfaDto } from './dto';
@ApiTags('identity') @Controller('identity') @UseGuards(TenantGuard, RbacGuard)
export class IdentityController { constructor(private readonly identity: IdentityService) {}
  @Post('users') @RequiresPermissions('admin:manage') createUser(@Req() req: Request, @Body() dto: CreateUserDto) { return this.identity.createUser(tenantIdFromRequest(req as any), dto); }
  @Get('users') @RequiresPermissions('admin:manage') users(@Req() req: Request) { return this.identity.listUsers(tenantIdFromRequest(req as any)); }
  @Post('auth/login') login(@Req() req: Request, @Body() dto: LoginDto) { return this.identity.login(tenantIdFromRequest(req as any), dto); }
  @Post('roles') @RequiresPermissions('admin:manage') createRole(@Req() req: Request, @Body() dto: CreateRoleDto) { return this.identity.createRole(tenantIdFromRequest(req as any), dto); }
  @Post('users/:id/roles') @RequiresPermissions('admin:manage') assignRole(@Req() req: Request, @Param('id') id: string, @Body() dto: AssignRoleDto) { return this.identity.assignRole(tenantIdFromRequest(req as any), id, dto); }
  @Post('users/:id/mfa/enroll') @RequiresPermissions('admin:manage') enrollMfa(@Req() req: Request, @Param('id') id: string) { return this.identity.enrollMfa(tenantIdFromRequest(req as any), id); }
  @Post('users/:id/mfa/verify') verifyMfa(@Req() req: Request, @Param('id') id: string, @Body() dto: VerifyMfaDto) { return this.identity.verifyMfa(tenantIdFromRequest(req as any), id, dto); }
  @Post('sso/connections') @RequiresPermissions('admin:manage') sso(@Req() req: Request, @Body() dto: SsoConnectionDto) { return this.identity.configureSso(tenantIdFromRequest(req as any), dto); }
  @Get('sso/:provider/login') ssoLogin(@Req() req: Request, @Param('provider') provider: string, @Query('redirectUri') redirectUri: string) { return this.identity.ssoLoginUrl(tenantIdFromRequest(req as any), provider, redirectUri); }
}
