import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
export type SortDirection = 'asc' | 'desc';
export interface ListQuery {
    page?: number;
    pageSize?: number;
    search?: string;
    sort?: string;
    filters?: Record<string, string | number | boolean | undefined>;
}
export declare class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    onModuleInit(): Promise<void>;
    onModuleDestroy(): Promise<void>;
    withTenant<T>(tenantId: string, fn: () => Promise<T>): Promise<T>;
}
export declare class DatabaseModule {
}
export declare class TenantCrudRepository<TCreate extends Record<string, unknown>, TUpdate extends Record<string, unknown>> {
    private readonly prisma;
    private readonly modelName;
    private readonly searchFields;
    constructor(prisma: PrismaService, modelName: string, searchFields?: string[]);
    private delegate;
    private buildWhere;
    create(tenantId: string, data: TCreate): Promise<unknown>;
    list(tenantId: string, query?: ListQuery): Promise<{
        data: unknown[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    get(tenantId: string, id: string): Promise<unknown>;
    update(tenantId: string, id: string, data: TUpdate): Promise<unknown>;
    softDelete(tenantId: string, id: string): Promise<unknown>;
}
export declare function tenantId(): string;
export declare function optionalTenantId(): string | undefined;
