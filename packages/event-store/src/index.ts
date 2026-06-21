import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DomainEvent } from '@hcloud/domain';
import { PrismaService } from '@hcloud/database';
import { optionalTenantContext } from '@hcloud/tenant-context';

@Injectable()
export class EventStoreRepository {
  constructor(private readonly prisma: PrismaService) {}

  async append(events: DomainEvent[]): Promise<void> {
    if (events.length === 0) return;
    await this.prisma.$transaction(async (tx) => {
      for (const event of events) {
        await tx.eventStore.create({
          data: {
            id: event.eventId,
            tenantId: event.tenantId,
            aggregateType: event.aggregateType,
            aggregateId: event.aggregateId,
            aggregateVersion: event.aggregateVersion,
            eventType: event.eventType,
            payload: event.payload,
            metadata: {
              actorUserId: event.actorUserId,
              correlationId: event.correlationId,
            },
            occurredAt: event.occurredAt,
          },
        });
        await tx.outboxEvent.create({
          data: {
            id: randomUUID(),
            tenantId: event.tenantId,
            eventType: event.eventType,
            aggregateType: event.aggregateType,
            aggregateId: event.aggregateId,
            payload: event.payload,
            headers: { correlationId: event.correlationId },
            status: 'PENDING',
            availableAt: new Date(),
          },
        });
      }
    });
  }

  async load(tenantId: string, aggregateType: string, aggregateId: string): Promise<DomainEvent[]> {
    const rows = await this.prisma.eventStore.findMany({
      where: { tenantId, aggregateType, aggregateId },
      orderBy: { aggregateVersion: 'asc' },
    });
    return rows.map((row) => ({
      eventId: row.id,
      tenantId: row.tenantId,
      aggregateType: row.aggregateType,
      aggregateId: row.aggregateId,
      aggregateVersion: row.aggregateVersion,
      eventType: row.eventType,
      occurredAt: row.occurredAt,
      actorUserId: (row.metadata as any)?.actorUserId,
      correlationId: (row.metadata as any)?.correlationId,
      payload: row.payload as Record<string, unknown>,
    }));
  }

  domainEvent(eventType: string, aggregateType: string, aggregateId: string, version: number, payload: Record<string, unknown>): DomainEvent {
    const ctx = optionalTenantContext();
    if (!ctx) throw new Error('Tenant context is required to create a domain event');
    return {
      eventId: randomUUID(),
      eventType,
      tenantId: ctx.tenantId,
      aggregateType,
      aggregateId,
      aggregateVersion: version,
      occurredAt: new Date(),
      actorUserId: ctx.userId,
      correlationId: ctx.correlationId,
      payload,
    };
  }
}
