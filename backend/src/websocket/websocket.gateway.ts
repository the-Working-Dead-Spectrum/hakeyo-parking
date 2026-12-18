import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true
  },
  namespace: '/'
})
export class WebsocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedClients = new Map<string, AuthenticatedSocket>();

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.replace('Bearer ', '');
      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token, {
        secret: this.configService.get<string>('JWT_SECRET') || 'dev-secret-change-in-production'
      });

      client.userId = payload.sub;
      client.userRole = payload.role;
      this.connectedClients.set(client.id, client);

      client.join(`user:${payload.sub}`);
      client.join(`role:${payload.role}`);

      console.log(`Client connected: ${client.id} (user: ${payload.sub}, role: ${payload.role})`);
    } catch (error) {
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    this.connectedClients.delete(client.id);
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('subscribe:vehicles')
  handleSubscribeVehicles(@ConnectedSocket() client: AuthenticatedSocket) {
    client.join('vehicles');
    return { event: 'subscribed', data: { channel: 'vehicles' } };
  }

  @SubscribeMessage('subscribe:tickets')
  handleSubscribeTickets(@ConnectedSocket() client: AuthenticatedSocket) {
    client.join('tickets');
    return { event: 'subscribed', data: { channel: 'tickets' } };
  }

  @SubscribeMessage('subscribe:payments')
  handleSubscribePayments(@ConnectedSocket() client: AuthenticatedSocket) {
    client.join('payments');
    return { event: 'subscribed', data: { channel: 'payments' } };
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: AuthenticatedSocket) {
    return { event: 'pong', data: { timestamp: Date.now() } };
  }

  broadcastVehicleUpdate(data: any) {
    this.server.to('vehicles').emit('vehicle:updated', data);
  }

  broadcastTicketUpdate(data: any) {
    this.server.to('tickets').emit('ticket:updated', data);
  }

  broadcastPaymentUpdate(data: any) {
    this.server.to('payments').emit('payment:updated', data);
  }

  broadcastToRole(role: string, event: string, data: any) {
    this.server.to(`role:${role}`).emit(event, data);
  }

  broadcastToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }
}