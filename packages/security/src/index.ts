import crypto from 'node:crypto';
import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { jwtVerify } from 'jose';
import { getConfig } from '@hcloud/config';
import { getTenantContext } from '@hcloud/tenant-context';

export const REQUIRED_PERMISSIONS = 'hcloud:requiredPermissions';
export const REQUIRED_ROLES = 'hcloud:requiredRoles';

export const RequiresPermissions = (...permissions: string[]) => SetMetadata(REQUIRED_PERMISSIONS, permissions);
export const RequiresRoles = (...roles: string[]) => SetMetadata(REQUIRED_ROLES, roles);

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const tenantId = req.header('x-tenant-id');
    if (!tenantId) throw new UnauthorizedException('Missing tenant header');
    return true;
  }
}

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(REQUIRED_PERMISSIONS, [
      context.getHandler(),
      context.getClass(),
    ]) ?? [];
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(REQUIRED_ROLES, [
      context.getHandler(),
      context.getClass(),
    ]) ?? [];
    if (requiredPermissions.length === 0 && requiredRoles.length === 0) return true;
    const tenant = getTenantContext();
    const roleOk = requiredRoles.length === 0 || requiredRoles.some((role) => tenant.roles.includes(role));
    const permissionOk = requiredPermissions.length === 0 || requiredPermissions.every((p) => tenant.permissions.includes(p));
    if (!roleOk || !permissionOk) throw new ForbiddenException('Insufficient role or permission');
    return true;
  }
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const config = getConfig();
    if (config.AUTH_DISABLED) return true;
    const req = context.switchToHttp().getRequest();
    const auth = req.header('authorization');
    if (!auth?.startsWith('Bearer ')) throw new UnauthorizedException('Missing bearer token');
    const secret = new TextEncoder().encode(config.JWT_SHARED_SECRET);
    try {
      const { payload } = await jwtVerify(auth.slice('Bearer '.length), secret, {
        issuer: config.JWT_ISSUER,
        audience: config.JWT_AUDIENCE,
      });
      req.user = payload;
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid bearer token');
    }
  }
}

export type AbacResource = {
  tenantId: string;
  facilityId?: string | null;
  patientId?: string | null;
  sensitivity?: 'normal' | 'restricted' | 'behavioral_health' | 'substance_use';
  ownerUserId?: string | null;
};

export type AbacAction = 'read' | 'write' | 'delete' | 'sign' | 'approve' | 'export' | 'break_glass';

export interface AbacDecision {
  allowed: boolean;
  reason: string;
  obligations: string[];
}

@Injectable()
export class AbacPolicyEngine {
  decide(action: AbacAction, resource: AbacResource): AbacDecision {
    const ctx = getTenantContext();
    if (ctx.tenantId !== resource.tenantId) return { allowed: false, reason: 'cross_tenant_denied', obligations: [] };
    if (resource.sensitivity !== 'normal' && resource.sensitivity && !ctx.breakGlass && !ctx.permissions.includes('restricted:read')) {
      return { allowed: false, reason: 'restricted_record_requires_break_glass_or_permission', obligations: [] };
    }
    if (action === 'export' && !ctx.permissions.includes('phi:export')) {
      return { allowed: false, reason: 'export_permission_required', obligations: [] };
    }
    if (ctx.breakGlass) {
      return { allowed: true, reason: 'break_glass', obligations: ['audit_break_glass', 'notify_privacy_officer'] };
    }
    return { allowed: true, reason: 'policy_allowed', obligations: ['audit_phi_access'] };
  }
}

export function hashSha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function encryptField(plainText: string, keyBase64 = getConfig().FIELD_ENCRYPTION_KEY_BASE64): string {
  const key = Buffer.from(keyBase64, 'base64');
  if (key.length !== 32) throw new Error('Field encryption key must be 32 bytes base64 encoded');
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

export function decryptField(cipherTextBase64: string, keyBase64 = getConfig().FIELD_ENCRYPTION_KEY_BASE64): string {
  const key = Buffer.from(keyBase64, 'base64');
  const payload = Buffer.from(cipherTextBase64, 'base64');
  const iv = payload.subarray(0, 12);
  const tag = payload.subarray(12, 28);
  const encrypted = payload.subarray(28);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
}

export class TotpService {
  generateSecret(): string { return crypto.randomBytes(20).toString('base64url'); }
  code(secret: string, timeStepSeconds = 30, digits = 6, now = Date.now()): string {
    const counter = Math.floor(now / 1000 / timeStepSeconds);
    const buffer = Buffer.alloc(8);
    buffer.writeBigUInt64BE(BigInt(counter));
    const hmac = crypto.createHmac('sha1', Buffer.from(secret, 'base64url')).update(buffer).digest();
    const offset = hmac[hmac.length - 1] & 0xf;
    const binary = ((hmac[offset] & 0x7f) << 24) | ((hmac[offset + 1] & 0xff) << 16) | ((hmac[offset + 2] & 0xff) << 8) | (hmac[offset + 3] & 0xff);
    return String(binary % 10 ** digits).padStart(digits, '0');
  }
  verify(secret: string, code: string, window = 1): boolean {
    const step = 30_000;
    for (let i = -window; i <= window; i += 1) {
      if (this.code(secret, 30, 6, Date.now() + i * step) === code) return true;
    }
    return false;
  }
}
