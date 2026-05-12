import { Schema, model } from 'mongoose';

const communityChannelSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 80 },
    type: {
      type: String,
      enum: ['general', 'announcements', 'events', 'study-help', 'memes', 'marketplace', 'voice-ready'],
      default: 'general',
    },
    community: { type: Schema.Types.ObjectId, ref: 'Community', required: true, index: true },
    permissions: {
      canSendMessages: { type: [String], default: ['member', 'moderator', 'admin', 'owner'] },
      canPinMessages: { type: [String], default: ['moderator', 'admin', 'owner'] },
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    isArchived: { type: Boolean, default: false },
    position: { type: Number, default: 0 },
  },
  { timestamps: true }
);

communityChannelSchema.index({ community: 1, slug: 1 }, { unique: true });

export const CommunityChannelModel = model('CommunityChannel', communityChannelSchema);