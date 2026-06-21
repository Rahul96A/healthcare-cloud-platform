import { Injectable } from '@nestjs/common';
import { PrismaService } from '@hcloud/database';
@Injectable()
export class AuditService { constructor(private readonly prisma: PrismaService) {}
  logs(tenantId: string, query: any) { return this.prisma.auditLog.findMany({ where: { tenantId, actorUserId: query.actorUserId, patientId: query.patientId, resourceType: query.resourceType }, orderBy: { occurredAt: 'desc' }, take: Math.min(Number(query.take ?? 200), 1000) }); }
  phi(tenantId: string, query: any) { return this.prisma.phiAccessLog.findMany({ where: { tenantId, patientId: query.patientId, actorUserId: query.actorUserId }, orderBy: { occurredAt: 'desc' }, take: Math.min(Number(query.take ?? 200), 1000) }); }
  security(tenantId: string) { return this.prisma.securityEvent.findMany({ where: { tenantId, deletedAt: null }, orderBy: { createdAt: 'desc' }, take: 500 }); }
  createSecurityEvent(tenantId: string, dto: any) { return this.prisma.securityEvent.create({ data: { tenantId, severity: dto.severity, category: dto.category, actorUserId: dto.actorUserId, sourceIp: dto.sourceIp, message: dto.message, metadata: dto.metadata ?? {} } }); }
}
