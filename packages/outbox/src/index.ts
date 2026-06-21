import { Injectable, Logger } from '@nestjs/common';
import { ServiceBusClient } from '@azure/service-bus';
import { PrismaService } from '@hcloud/database';
import { getConfig } from '@hcloud/config';

export interface EventPublisher {
  publish(topic: string, payload: unknown, headers?: Record<string, unknown>): Promise<void>;
}

@Injectable()
export class AzureServiceBusPublisher implements EventPublisher {
  private readonly client?: ServiceBusClient;
  constructor() {
    const connectionString = getConfig().AZURE_SERVICE_BUS_CONNECTION_STRING;
    this.client = connectionString ? new ServiceBusClient(connectionString) : undefined;
  }
  async publish(topic: string, payload: unknown, headers: Record<string, unknown> = {}): Promise<void> {
    if (!this.client) return;
    const sender = this.client.createSender(topic);
    try {
      await sender.sendMessages({ body: payload, applicationProperties: headers });
    } finally {
      await sender.close();
    }
  }
}

@Injectable()
export class OutboxProcessor {
  private readonly logger = new Logger(OutboxProcessor.name);
  constructor(private readonly prisma: PrismaService, private readonly publisher: AzureServiceBusPublisher) {}

  async publishBatch(limit = 100): Promise<number> {
    const rows = await this.prisma.outboxEvent.findMany({
      where: { status: 'PENDING', availableAt: { lte: new Date() } },
      orderBy: { createdAt: 'asc' },
      take: limit,
    });
    for (const row of rows) {
      try {
        await this.publisher.publish(row.eventType, row.payload, row.headers as Record<string, unknown>);
        await this.prisma.outboxEvent.update({ where: { id: row.id }, data: { status: 'PUBLISHED', publishedAt: new Date() } });
      } catch (error) {
        this.logger.error(`Outbox publish failed for ${row.id}`, error instanceof Error ? error.stack : undefined);
        await this.prisma.outboxEvent.update({
          where: { id: row.id },
          data: { attempts: { increment: 1 }, lastError: error instanceof Error ? error.message : String(error), availableAt: new Date(Date.now() + 60_000) },
        });
      }
    }
    return rows.length;
  }
}
