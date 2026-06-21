import { Injectable } from '@nestjs/common';
import { PrismaService } from '@hcloud/database';
@Injectable()
export class TenantService { constructor(private readonly prisma: PrismaService) {}
  provision(dto: any) { return this.prisma.$transaction(async (tx) => { const tenant = await tx.tenant.create({ data: { name: dto.name, slug: dto.slug, type: dto.type, isolationMode: dto.isolationMode ?? 'SHARED_DATABASE', status: 'ACTIVE', region: dto.region ?? 'eastus', metadata: dto.metadata ?? {} } }); await tx.tenantFeature.createMany({ data: ['patients','ehr','appointments','billing','ai','analytics'].map((feature) => ({ tenantId: tenant.id, feature, enabled: true, config: {} })) }); return tenant; }); }
  list() { return this.prisma.tenant.findMany({ where: { deletedAt: null }, orderBy: { createdAt: 'desc' }, take: 500 }); }
  get(id: string) { return this.prisma.tenant.findUniqueOrThrow({ where: { id } }); }
  update(id: string, dto: any) { return this.prisma.tenant.update({ where: { id }, data: dto }); }
  addDomain(tenantId: string, domain: string) { return this.prisma.tenantDomain.create({ data: { tenantId, domain } }); }
  setFeature(tenantId: string, feature: string, enabled: boolean, config: Record<string, unknown> = {}) { return this.prisma.tenantFeature.upsert({ where: { tenantId_feature: { tenantId, feature } }, create: { tenantId, feature, enabled, config }, update: { enabled, config } }); }
}
