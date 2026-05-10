import { Schema, model } from 'mongoose';

const chatSchema = new Schema(
  {
    roomId: { type: String, required: true, unique: true, index: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true },
    title: { type: String, required: true },
    members: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    latestMessage: { type: String, default: '' },
    latestMessageAt: { type: Date },
    isGroup: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ChatModel = model('Chat', chatSchema);
