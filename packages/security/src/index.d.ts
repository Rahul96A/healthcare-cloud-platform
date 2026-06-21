import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
export declare const REQUIRED_PERMISSIONS = "hcloud:requiredPermissions";
export declare const REQUIRED_ROLES = "hcloud:requiredRoles";
export declare const RequiresPermissions: (...permissions: string[]) => import("@nestjs/common").CustomDecorator<string>;
export declare const RequiresRoles: (...roles: string[]) => import("@nestjs/common").CustomDecorator<string>;
export declare class TenantGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean;
}
export declare class RbacGuard implements CanActivate {
    private readonly reflector;
    constructor(reflector: Reflector);
    canActivate(context: ExecutionContext): boolean;
}
export declare class JwtAuthGuard implements CanActivate {
    canActivate(context: ExecutionContext): Promise<boolean>;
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
export declare class AbacPolicyEngine {
    decide(action: AbacAction, resource: AbacResource): AbacDecision;
}
export declare function hashSha256(value: string): string;
export declare function encryptField(plainText: string, keyBase64?: string): string;
export declare function decryptField(cipherTextBase64: string, keyBase64?: string): string;
export declare class TotpService {
    generateSecret(): string;
    code(secret: string, timeStepSeconds?: number, digits?: number, now?: number): string;
    verify(secret: string, code: string, window?: number): boolean;
}
