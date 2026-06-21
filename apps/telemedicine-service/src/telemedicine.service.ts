import crypto from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@hcloud/database';
@Injectable()
export class TelemedicineService { constructor(private readonly prisma: PrismaService) {}
  createSession(tenantId: string, dto: any) { return this.prisma.telemedicineSession.create({ data: { tenantId, appointmentId: dto.appointmentId, patientId: dto.patientId, providerId: dto.providerId, roomName: dto.roomName ?? `room-${crypto.randomUUID()}`, status: 'SCHEDULED' } }); }
  token(tenantId: string, sessionId: string, userId: string) { return this.prisma.telemedicineSession.findFirstOrThrow({ where: { tenantId, id: sessionId } }).then((session) => ({ token: crypto.createHmac('sha256', process.env.JWT_SHARED_SECRET ?? 'dev-only-change-me').update(`${tenantId}:${session.id}:${userId}`).digest('base64url'), roomName: session.roomName, expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString() })); }
  start(tenantId: string, id: string) { return this.prisma.telemedicineSession.update({ where: { id }, data: { status: 'IN_PROGRESS', startedAt: new Date() } }); }
  complete(tenantId: string, id: string, summary?: string) { return this.prisma.telemedicineSession.update({ where: { id }, data: { status: 'COMPLETED', endedAt: new Date(), summary } }); }
  message(tenantId: string, sessionId: string, senderUserId: string | undefined, message: string, attachments: unknown[] = []) { return this.prisma.telemedicineChatMessage.create({ data: { tenantId, sessionId, senderUserId, message, attachments } }); }
  recording(tenantId: string, dto: any) { return this.prisma.telemedicineRecording.create({ data: { tenantId, sessionId: dto.sessionId, storageUri: dto.storageUri, durationSeconds: dto.durationSeconds, status: 'PROCESSING' } }); }
}
