import mongoose, { Schema, model } from 'mongoose';

const muteSchema = new Schema(
  {
    until: { type: Date },
    reason: { type: String, default: '' },
  },
  { _id: false }
);

const banSchema = new Schema(
  {
    active: { type: Boolean, default: false },
    until: { type: Date },
    reason: { type: String, default: '' },
  },
  { _id: false }
);

const communityMemberSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    community: { type: Schema.Types.ObjectId, ref: 'Community', required: true, index: true },
    role: { type: String, enum: ['owner', 'admin', 'moderator', 'member'], default: 'member' },
    joinedAt: { type: Date, default: Date.now },
    reputationInCommunity: { type: Number, default: 0 },
    muteStatus: { type: muteSchema, default: {} },
    banStatus: { type: banSchema, default: {} },
    lastSeenAt: { type: Date },
    unreadCount: { type: Number, default: 0 },
    invitedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    requestStatus: { type: String, enum: ['approved', 'pending', 'rejected'], default: 'approved' },
  },
  { timestamps: true }
);

communityMemberSchema.index({ user: 1, community: 1 }, { unique: true });

export const CommunityMemberModel = model('CommunityMember', communityMemberSchema);