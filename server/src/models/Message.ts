import { Schema, model } from 'mongoose';

const messageSchema = new Schema(
  {
    roomId: { type: String, required: true, index: true },
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true },
    attachments: [{ type: String }],
    seenBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

messageSchema.index({ roomId: 1, createdAt: -1 });

export const MessageModel = model('Message', messageSchema);
