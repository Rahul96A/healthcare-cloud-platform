import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';
import { Injectable, NestMiddleware, BadRequestException } from '@nestjs/common';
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

const store = new AsyncLocalStorage<TenantContext>();

function splitHeader(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap((entry) => String(entry).split(','));
  if (value === undefined) return [];
  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function runWithTenantContext<T>(context: TenantContext, fn: () => T): T {
  return store.run(context, fn);
}

export function getTenantContext(): TenantContext {
  const context = store.getStore();
  if (!context) throw new BadRequestException('Tenant context is not available');
  return context;
}

export function optionalTenantContext(): TenantContext | undefined {
  return store.getStore();
}

export function tenantIdFromRequest(req: Request): string {
  const header = req.header('x-tenant-id');
  if (!header) throw new BadRequestException('x-tenant-id header is required');
  return header;
}

@Injectable()
export class TenantContextMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const correlationId = req.header('x-correlation-id') ?? randomUUID();
    res.setHeader('x-correlation-id', correlationId);
    const context: TenantContext = {
      tenantId: req.header('x-tenant-id') ?? '00000000-0000-0000-0000-000000000001',
      userId: req.header('x-user-id') ?? undefined,
      facilityId: req.header('x-facility-id') ?? undefined,
      roles: splitHeader(req.header('x-roles')),
      permissions: splitHeader(req.header('x-permissions')),
      purposeOfUse: req.header('x-purpose-of-use') ?? 'treatment',
      breakGlass: req.header('x-break-glass') === 'true',
      correlationId,
    };
    runWithTenantContext(context, next);
  }
}
