import { Injectable } from '@nestjs/common';
import { PrismaService } from '@hcloud/database';
@Injectable()
export class AnalyticsService { constructor(private readonly prisma: PrismaService) {}
  executive(tenantId: string) { return this.prisma.$transaction([this.prisma.patient.count({ where: { tenantId, deletedAt: null } }), this.prisma.appointment.count({ where: { tenantId, deletedAt: null } }), this.prisma.invoice.aggregate({ where: { tenantId, deletedAt: null }, _sum: { totalMinor: true, balanceMinor: true } }), this.prisma.insuranceClaim.groupBy({ by: ['status'], where: { tenantId, deletedAt: null }, _count: true })]).then(([patients, appointments, revenue, claims]) => ({ patients, appointments, revenue: revenue._sum, claims })); }
  patient(tenantId: string) { return this.prisma.$queryRawUnsafe('select * from mv_patient_360 where tenant_id = $1::uuid limit 1000', tenantId); }
  revenue(tenantId: string) { return this.prisma.$queryRawUnsafe('select * from mv_revenue_daily where tenant_id = $1::uuid order by day desc limit 365', tenantId); }
  operations(tenantId: string) { return this.prisma.$queryRawUnsafe('select * from mv_appointment_utilization where tenant_id = $1::uuid order by day desc limit 365', tenantId); }
  clinical(tenantId: string) { return this.prisma.riskScore.groupBy({ by: ['scoreType','riskLevel'], where: { tenantId, deletedAt: null }, _count: true, _avg: { score: true } }); }
  refresh() { return this.prisma.$executeRawUnsafe('call refresh_operational_views()').then(() => ({ refreshed: true, at: new Date().toISOString() })); }
}
