import type { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from '../config/env';
import { MessageModel } from '../models/Message';
import { NotificationModel } from '../models/Notification';
import { CommunityMessageModel } from '../models/CommunityMessage';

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

    socket.on('community:join', ({ communityId, channelId }) => {
      socket.join(`community:${communityId}`);
      if (channelId) socket.join(`community:${communityId}:channel:${channelId}`);
      socket.emit('community:joined', { communityId, channelId });
    });

    socket.on('community:leave', ({ communityId, channelId }) => {
      socket.leave(`community:${communityId}`);
      if (channelId) socket.leave(`community:${communityId}:channel:${channelId}`);
    });

    socket.on('community:typing', ({ communityId, channelId, isTyping }) => {
      socket.to(`community:${communityId}:channel:${channelId}`).emit('community:typing', {
        communityId,
        channelId,
        isTyping,
        socketId: socket.id,
      });
    });

    socket.on('community:message:new', async ({ communityId, channelId, senderId, content, attachments, replyTo, mentions }) => {
      const message = await CommunityMessageModel.create({
        community: communityId,
        channel: channelId,
        sender: senderId,
        content,
        attachments: attachments ?? [],
        replyTo,
        mentions: mentions ?? [],
      });

      const hydrated = await CommunityMessageModel.findById(message._id)
        .populate('sender', 'username fullName avatarUrl level')
        .populate('replyTo', 'content sender createdAt')
        .lean();

      io.to(`community:${communityId}:channel:${channelId}`).emit('community:message:new', hydrated);
      io.to(`community:${communityId}`).emit('community:activity', { communityId, messageCount: 1 });
    });

    socket.on('community:message:reaction', ({ communityId, channelId, messageId, emoji, userId }) => {
      socket.to(`community:${communityId}:channel:${channelId}`).emit('community:message:reaction', {
        communityId,
        channelId,
        messageId,
        emoji,
        userId,
      });
    });
  });

  return io;
}
