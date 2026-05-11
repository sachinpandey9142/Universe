import type { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from '../config/env';
import { MessageModel } from '../models/Message';
import { NotificationModel } from '../models/Notification';

export function createSocketServer(server: HttpServer) {
  const io = new SocketIOServer(server, {
    cors: {
      origin: env.corsOrigin.split(','),
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('join-room', async ({ roomId }) => {
      socket.join(roomId);
      socket.emit('room-joined', { roomId });
    });

    socket.on('typing', ({ roomId, isTyping }) => {
      socket.to(roomId).emit('typing', { roomId, isTyping, socketId: socket.id });
    });

    socket.on('message:new', async ({ roomId, senderId, body }) => {
      const message = await MessageModel.create({ roomId, senderId, body });
      io.to(roomId).emit('message:new', message);
    });

    socket.on('notification:new', async ({ userId, title, body, meta }) => {
      const notification = await NotificationModel.create({ userId, title, body, meta, type: 'system' });
      io.emit(`notification:${userId}`, notification);
    });

    socket.on('join-campus', ({ universityId }) => {
      socket.join(`campus:${universityId}`);
    });

    socket.on('leave-campus', ({ universityId }) => {
      socket.leave(`campus:${universityId}`);
    });

    socket.on('campus:post-activity', ({ universityId, postId, activityType, count }) => {
      // activityType could be 'hype', 'comment'
      socket.to(`campus:${universityId}`).emit('campus:post-activity', { postId, activityType, count });
    });

    socket.on('campus:new-post', ({ universityId, post }) => {
      socket.to(`campus:${universityId}`).emit('campus:new-post', post);
    });

    socket.on('presence:update', ({ userId, online }) => {
      io.emit('presence:update', { userId, online });
    });
  });

  return io;
}
