import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { TelemedicineService } from './telemedicine.service';
@WebSocketGateway({ cors: { origin: '*' }, namespace: '/telemedicine' })
export class TelemedicineGateway { @WebSocketServer() server!: Server; constructor(private readonly telemedicine: TelemedicineService) {}
  @SubscribeMessage('join') join(@ConnectedSocket() socket: Socket, @MessageBody() body: any) { socket.join(body.sessionId); socket.emit('joined', { sessionId: body.sessionId }); }
  @SubscribeMessage('chat') async chat(@ConnectedSocket() socket: Socket, @MessageBody() body: any) { const msg = await this.telemedicine.message(body.tenantId, body.sessionId, body.senderUserId, body.message, body.attachments ?? []); this.server.to(body.sessionId).emit('chat', msg); }
  @SubscribeMessage('signal') signal(@MessageBody() body: any) { this.server.to(body.sessionId).emit('signal', body); }
}
