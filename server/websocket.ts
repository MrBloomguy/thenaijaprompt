
import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { storage } from './storage';

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

let io: SocketIOServer;

export function setupWebSocket(httpServer: HttpServer) {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log('User connected:', socket.id);

    socket.on('authenticate', (userId: string) => {
      socket.userId = userId;
      socket.join(`user:${userId}`);
      console.log(`User ${userId} authenticated and joined room`);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  return io;
}

export function sendNotificationToUser(userId: string, notification: any) {
  if (io) {
    io.to(`user:${userId}`).emit('notification', notification);
  }
}

export function broadcastToAll(event: string, data: any) {
  if (io) {
    io.emit(event, data);
  }
}

export { io };
