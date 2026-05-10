import { ChatModel } from '../models/Chat';
import { MessageModel } from '../models/Message';

export async function listCommunities(universityId?: string) {
  const filter = universityId ? { universityId } : {};
  return ChatModel.find(filter).sort({ updatedAt: -1 }).lean();
}

export async function listMessages(roomId: string, page = 1, limit = 30) {
  return MessageModel.find({ roomId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('senderId', 'username fullName avatarUrl')
    .lean();
}
