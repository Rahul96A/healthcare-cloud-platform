import { Global, Injectable, Module, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { getTenantContext, optionalTenantContext } from '@hcloud/tenant-context';

export type SortDirection = 'asc' | 'desc';
export interface ListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  sort?: string;
  filters?: Record<string, string | number | boolean | undefined>;
}

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }
  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
  async withTenant<T>(tenantId: string, fn: () => Promise<T>): Promise<T> {
    await this.$executeRawUnsafe(`select set_config('app.tenant_id', $1, true)`, tenantId);
    return fn();
  }
}

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class DatabaseModule {}

export class TenantCrudRepository<TCreate extends Record<string, unknown>, TUpdate extends Record<string, unknown>> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly modelName: string,
    private readonly searchFields: string[] = [],
  ) {}

  private delegate(): any {
    const delegate = (this.prisma as any)[this.modelName];
    if (!delegate) throw new Error(`Prisma model delegate ${this.modelName} is not available`);
    return delegate;
  }

  private buildWhere(tenantId: string, query: ListQuery = {}): Record<string, unknown> {
    const where: Record<string, unknown> = { tenantId, deletedAt: null };
    if (query.search && this.searchFields.length > 0) {
      where.OR = this.searchFields.map((field) => ({ [field]: { contains: query.search, mode: 'insensitive' } }));
    }
    for (const [key, value] of Object.entries(query.filters ?? {})) {
      if (value !== undefined && value !== '') where[key] = value;
    }
    return where;
  }

  async create(tenantId: string, data: TCreate): Promise<unknown> {
    return this.delegate().create({ data: { ...data, tenantId } });
  }

  async list(tenantId: string, query: ListQuery = {}): Promise<{ data: unknown[]; total: number; page: number; pageSize: number }> {
    const page = Math.max(query.page ?? 1, 1);
    const pageSize = Math.min(Math.max(query.pageSize ?? 50, 1), 200);
    const [field, directionRaw] = (query.sort ?? 'createdAt:desc').split(':');
    const direction: SortDirection = directionRaw === 'asc' ? 'asc' : 'desc';
    const where = this.buildWhere(tenantId, query);
    const [data, total] = await this.prisma.$transaction([
      this.delegate().findMany({ where, skip: (page - 1) * pageSize, take: pageSize, orderBy: { [field]: direction } }),
      this.delegate().count({ where }),
    ]);
    return { data, total, page, pageSize };
  }

  async get(tenantId: string, id: string): Promise<unknown> {
    const result = await this.delegate().findFirst({ where: { id, tenantId, deletedAt: null } });
    if (!result) throw new Error(`${this.modelName} ${id} was not found`);
    return result;
  }

  async update(tenantId: string, id: string, data: TUpdate): Promise<unknown> {
    await this.get(tenantId, id);
    return this.delegate().update({ where: { id }, data });
  }

  async softDelete(tenantId: string, id: string): Promise<unknown> {
    await this.get(tenantId, id);
    return this.delegate().update({ where: { id }, data: { deletedAt: new Date() } });
  }
}

export function tenantId(): string {
  return getTenantContext().tenantId;
}

export function optionalTenantId(): string | undefined {
  return optionalTenantContext()?.tenantId;
}
