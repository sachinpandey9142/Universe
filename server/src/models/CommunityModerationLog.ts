import { Schema, model } from 'mongoose';

const communityModerationLogSchema = new Schema(
  {
    community: { type: Schema.Types.ObjectId, ref: 'Community', required: true, index: true },
    actor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    targetUser: { type: Schema.Types.ObjectId, ref: 'User' },
    targetMessage: { type: Schema.Types.ObjectId, ref: 'CommunityMessage' },
    action: {
      type: String,
      enum: ['mute', 'kick', 'ban', 'delete-message', 'pin-message', 'unpin-message', 'approve-request', 'reject-request', 'create-community'],
      required: true,
    },
    reason: { type: String, default: '' },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

communityModerationLogSchema.index({ community: 1, createdAt: -1 });

export const CommunityModerationLogModel = model('CommunityModerationLog', communityModerationLogSchema);