import { Schema, model } from 'mongoose';

const communityJoinRequestSchema = new Schema(
  {
    community: { type: Schema.Types.ObjectId, ref: 'Community', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    message: { type: String, default: '' },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

communityJoinRequestSchema.index({ community: 1, user: 1 }, { unique: true });

export const CommunityJoinRequestModel = model('CommunityJoinRequest', communityJoinRequestSchema);