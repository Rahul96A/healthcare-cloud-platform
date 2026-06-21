import { NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
export interface TenantContext {
    tenantId: string;
    userId?: string;
    facilityId?: string;
    roles: string[];
    permissions: string[];
    correlationId: string;
    purposeOfUse?: string;
    breakGlass?: boolean;
    authTime?: number;
}
export declare function runWithTenantContext<T>(context: TenantContext, fn: () => T): T;
export declare function getTenantContext(): TenantContext;
export declare function optionalTenantContext(): TenantContext | undefined;
export declare function tenantIdFromRequest(req: Request): string;
export declare class TenantContextMiddleware implements NestMiddleware {
    use(req: Request, res: Response, next: NextFunction): void;
}
