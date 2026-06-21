"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TotpService = exports.AbacPolicyEngine = exports.JwtAuthGuard = exports.RbacGuard = exports.TenantGuard = exports.RequiresRoles = exports.RequiresPermissions = exports.REQUIRED_ROLES = exports.REQUIRED_PERMISSIONS = void 0;
exports.hashSha256 = hashSha256;
exports.encryptField = encryptField;
exports.decryptField = decryptField;
const node_crypto_1 = __importDefault(require("node:crypto"));
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const jose_1 = require("jose");
const config_1 = require("../../config/src");
const tenant_context_1 = require("../../tenant-context/src");
exports.REQUIRED_PERMISSIONS = 'hcloud:requiredPermissions';
exports.REQUIRED_ROLES = 'hcloud:requiredRoles';
const RequiresPermissions = (...permissions) => (0, common_1.SetMetadata)(exports.REQUIRED_PERMISSIONS, permissions);
exports.RequiresPermissions = RequiresPermissions;
const RequiresRoles = (...roles) => (0, common_1.SetMetadata)(exports.REQUIRED_ROLES, roles);
exports.RequiresRoles = RequiresRoles;
let TenantGuard = class TenantGuard {
    canActivate(context) {
        const req = context.switchToHttp().getRequest();
        const tenantId = req.header('x-tenant-id');
        if (!tenantId)
            throw new common_1.UnauthorizedException('Missing tenant header');
        return true;
    }
};
exports.TenantGuard = TenantGuard;
exports.TenantGuard = TenantGuard = __decorate([
    (0, common_1.Injectable)()
], TenantGuard);
let RbacGuard = class RbacGuard {
    reflector;
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(context) {
        const requiredPermissions = this.reflector.getAllAndOverride(exports.REQUIRED_PERMISSIONS, [
            context.getHandler(),
            context.getClass(),
        ]) ?? [];
        const requiredRoles = this.reflector.getAllAndOverride(exports.REQUIRED_ROLES, [
            context.getHandler(),
            context.getClass(),
        ]) ?? [];
        if (requiredPermissions.length === 0 && requiredRoles.length === 0)
            return true;
        const tenant = (0, tenant_context_1.getTenantContext)();
        const roleOk = requiredRoles.length === 0 || requiredRoles.some((role) => tenant.roles.includes(role));
        const permissionOk = requiredPermissions.length === 0 || requiredPermissions.every((p) => tenant.permissions.includes(p));
        if (!roleOk || !permissionOk)
            throw new common_1.ForbiddenException('Insufficient role or permission');
        return true;
    }
};
exports.RbacGuard = RbacGuard;
exports.RbacGuard = RbacGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], RbacGuard);
let JwtAuthGuard = class JwtAuthGuard {
    async canActivate(context) {
        const config = (0, config_1.getConfig)();
        if (config.AUTH_DISABLED)
            return true;
        const req = context.switchToHttp().getRequest();
        const auth = req.header('authorization');
        if (!auth?.startsWith('Bearer '))
            throw new common_1.UnauthorizedException('Missing bearer token');
        const secret = new TextEncoder().encode(config.JWT_SHARED_SECRET);
        try {
            const { payload } = await (0, jose_1.jwtVerify)(auth.slice('Bearer '.length), secret, {
                issuer: config.JWT_ISSUER,
                audience: config.JWT_AUDIENCE,
            });
            req.user = payload;
            return true;
        }
        catch (error) {
            throw new common_1.UnauthorizedException('Invalid bearer token');
        }
    }
};
exports.JwtAuthGuard = JwtAuthGuard;
exports.JwtAuthGuard = JwtAuthGuard = __decorate([
    (0, common_1.Injectable)()
], JwtAuthGuard);
let AbacPolicyEngine = class AbacPolicyEngine {
    decide(action, resource) {
        const ctx = (0, tenant_context_1.getTenantContext)();
        if (ctx.tenantId !== resource.tenantId)
            return { allowed: false, reason: 'cross_tenant_denied', obligations: [] };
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
};
exports.AbacPolicyEngine = AbacPolicyEngine;
exports.AbacPolicyEngine = AbacPolicyEngine = __decorate([
    (0, common_1.Injectable)()
], AbacPolicyEngine);
function hashSha256(value) {
    return node_crypto_1.default.createHash('sha256').update(value).digest('hex');
}
function encryptField(plainText, keyBase64 = (0, config_1.getConfig)().FIELD_ENCRYPTION_KEY_BASE64) {
    const key = Buffer.from(keyBase64, 'base64');
    if (key.length !== 32)
        throw new Error('Field encryption key must be 32 bytes base64 encoded');
    const iv = node_crypto_1.default.randomBytes(12);
    const cipher = node_crypto_1.default.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([iv, tag, encrypted]).toString('base64');
}
function decryptField(cipherTextBase64, keyBase64 = (0, config_1.getConfig)().FIELD_ENCRYPTION_KEY_BASE64) {
    const key = Buffer.from(keyBase64, 'base64');
    const payload = Buffer.from(cipherTextBase64, 'base64');
    const iv = payload.subarray(0, 12);
    const tag = payload.subarray(12, 28);
    const encrypted = payload.subarray(28);
    const decipher = node_crypto_1.default.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
}
class TotpService {
    generateSecret() { return node_crypto_1.default.randomBytes(20).toString('base64url'); }
    code(secret, timeStepSeconds = 30, digits = 6, now = Date.now()) {
        const counter = Math.floor(now / 1000 / timeStepSeconds);
        const buffer = Buffer.alloc(8);
        buffer.writeBigUInt64BE(BigInt(counter));
        const hmac = node_crypto_1.default.createHmac('sha1', Buffer.from(secret, 'base64url')).update(buffer).digest();
        const offset = hmac[hmac.length - 1] & 0xf;
        const binary = ((hmac[offset] & 0x7f) << 24) | ((hmac[offset + 1] & 0xff) << 16) | ((hmac[offset + 2] & 0xff) << 8) | (hmac[offset + 3] & 0xff);
        return String(binary % 10 ** digits).padStart(digits, '0');
    }
    verify(secret, code, window = 1) {
        const step = 30_000;
        for (let i = -window; i <= window; i += 1) {
            if (this.code(secret, 30, 6, Date.now() + i * step) === code)
                return true;
        }
        return false;
    }
}
exports.TotpService = TotpService;
//# sourceMappingURL=index.js.map