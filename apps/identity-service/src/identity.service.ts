import argon2 from 'argon2';
import { SignJWT } from 'jose';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '@hcloud/database';
import { getConfig } from '@hcloud/config';
import { TotpService, hashSha256 } from '@hcloud/security';
import { AssignRoleDto, CreateRoleDto, CreateUserDto, LoginDto, SsoConnectionDto, VerifyMfaDto } from './dto';

@Injectable()
export class IdentityService {
  private readonly totp = new TotpService();
  constructor(private readonly prisma: PrismaService) {}

  async createUser(tenantId: string, dto: CreateUserDto) {
    const passwordHash = dto.password ? await argon2.hash(dto.password) : undefined;
    return this.prisma.user.create({ data: { tenantId, email: dto.email.toLowerCase(), firstName: dto.firstName, lastName: dto.lastName, phone: dto.phone, passwordHash, status: dto.password ? 'ACTIVE' : 'INVITED' } });
  }
  async login(tenantId: string, dto: LoginDto) {
    const user = await this.prisma.user.findFirst({ where: { tenantId, email: dto.email.toLowerCase(), deletedAt: null } });
    if (!user?.passwordHash || !(await argon2.verify(user.passwordHash, dto.password))) throw new UnauthorizedException('Invalid credentials');
    const roles = await this.prisma.userRole.findMany({ where: { tenantId, userId: user.id, deletedAt: null } });
    const token = await this.signAccessToken({ sub: user.id, tid: tenantId, email: user.email, roles: roles.map((role) => role.roleId) });
    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    return { accessToken: token, user };
  }
  async signAccessToken(payload: Record<string, unknown>) {
    const config = getConfig();
    return new SignJWT(payload).setProtectedHeader({ alg: 'HS256' }).setIssuer(config.JWT_ISSUER).setAudience(config.JWT_AUDIENCE).setIssuedAt().setExpirationTime('1h').sign(new TextEncoder().encode(config.JWT_SHARED_SECRET));
  }
  listUsers(tenantId: string) { return this.prisma.user.findMany({ where: { tenantId, deletedAt: null }, orderBy: { lastName: 'asc' }, take: 500 }); }
  createRole(tenantId: string, dto: CreateRoleDto) { return this.prisma.role.create({ data: { tenantId, name: dto.name, label: dto.label } }); }
  assignRole(tenantId: string, userId: string, dto: AssignRoleDto) { return this.prisma.userRole.create({ data: { tenantId, userId, roleId: dto.roleId, facilityId: dto.facilityId } }); }
  async enrollMfa(tenantId: string, userId: string) { const secret = this.totp.generateSecret(); const device = await this.prisma.mfaDevice.create({ data: { tenantId, userId, type: 'TOTP', secretHash: hashSha256(secret), enabled: false } }); return { deviceId: device.id, secret, otpauthUrl: `otpauth://totp/HCloud:${userId}?secret=${secret}&issuer=HCloud` }; }
  async verifyMfa(tenantId: string, userId: string, dto: VerifyMfaDto) { const device = await this.prisma.mfaDevice.findFirst({ where: { tenantId, id: dto.deviceId, userId } }); if (!device) throw new UnauthorizedException('MFA device not found'); return this.prisma.mfaDevice.update({ where: { id: device.id }, data: { enabled: true, verifiedAt: new Date() } }); }
  configureSso(tenantId: string, dto: SsoConnectionDto) { return this.prisma.ssoConnection.upsert({ where: { tenantId_provider: { tenantId, provider: dto.provider } }, create: { tenantId, provider: dto.provider, protocol: dto.protocol, issuer: dto.issuer, clientId: dto.clientId, metadata: dto.metadata ?? {} }, update: { protocol: dto.protocol, issuer: dto.issuer, clientId: dto.clientId, metadata: dto.metadata ?? {}, enabled: true } }); }
  ssoLoginUrl(tenantId: string, provider: string, redirectUri: string) { return this.prisma.ssoConnection.findFirstOrThrow({ where: { tenantId, provider, enabled: true } }).then((connection) => ({ url: `${connection.issuer.replace(/\/$/, '')}/authorize?client_id=${encodeURIComponent(connection.clientId)}&response_type=code&scope=openid%20profile%20email&redirect_uri=${encodeURIComponent(redirectUri)}&state=${tenantId}:${provider}` })); }
}
