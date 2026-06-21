import { Injectable } from '@nestjs/common';
import { PrismaService, TenantCrudRepository } from '@hcloud/database';
@Injectable()
export class NotificationService {
  private readonly repo = new TenantCrudRepository<Record<string, unknown>, Record<string, unknown>>(this.prisma, 'notificationEvent', ['name','title','eventType','feature']);
  constructor(private readonly prisma: PrismaService) {}
  create(tenantId: string, dto: Record<string, unknown>) { return this.repo.create(tenantId, dto); }
  list(tenantId: string, query: any) { return this.repo.list(tenantId, query); }
  get(tenantId: string, id: string) { return this.repo.get(tenantId, id); }
  update(tenantId: string, id: string, dto: Record<string, unknown>) { return this.repo.update(tenantId, id, dto); }
  delete(tenantId: string, id: string) { return this.repo.softDelete(tenantId, id); }
}
