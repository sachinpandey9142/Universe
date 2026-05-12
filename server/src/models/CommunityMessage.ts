import { Schema, model } from 'mongoose';

const reactionSchema = new Schema(
  {
    emoji: { type: String, required: true },
    userIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { _id: false }
);

const attachmentSchema = new Schema(
  {
    url: { type: String, required: true },
    type: { type: String, enum: ['image', 'video', 'file', 'link'], default: 'file' },
    name: { type: String, default: '' },
  },
  { _id: false }
);

const communityMessageSchema = new Schema(
  {
    sender: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    community: { type: Schema.Types.ObjectId, ref: 'Community', required: true, index: true },
    channel: { type: Schema.Types.ObjectId, ref: 'CommunityChannel', required: true, index: true },
    content: { type: String, default: '', maxlength: 4000 },
    messageType: { type: String, enum: ['text', 'image', 'video', 'announcement', 'poll', 'event', 'system'], default: 'text' },
    attachments: [attachmentSchema],
    reactions: [reactionSchema],
    replyTo: { type: Schema.Types.ObjectId, ref: 'CommunityMessage' },
    edited: { type: Boolean, default: false },
    deleted: { type: Boolean, default: false },
    mentions: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    seenBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    pinned: { type: Boolean, default: false },
    pinnedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    messageKey: { type: String, index: true },
  },
  { timestamps: true }
);

communityMessageSchema.index({ community: 1, channel: 1, createdAt: -1 });
communityMessageSchema.index({ community: 1, messageType: 1, createdAt: -1 });

export const CommunityMessageModel = model('CommunityMessage', communityMessageSchema);