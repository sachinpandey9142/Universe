import mongoose, { Schema, model } from 'mongoose';

const geoPointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true },
  },
  { _id: false }
);

const communitySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    description: { type: String, default: '', maxlength: 1000 },
    avatar: { type: String, default: '' },
    banner: { type: String, default: '' },
    category: { type: String, default: 'general', index: true },
    university: { type: Schema.Types.ObjectId, ref: 'University', required: true, index: true },
    creator: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    admins: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    moderators: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    members: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    xpRequired: { type: Number, default: 0 },
    privacyType: { type: String, enum: ['public', 'private', 'invite-only'], default: 'public' },
    rules: [{ type: String, maxlength: 180 }],
    tags: [{ type: String, index: true }],
    memberCount: { type: Number, default: 0 },
    messageCount: { type: Number, default: 0 },
    activityScore: { type: Number, default: 0, index: true },
    geoCampusRelation: { type: geoPointSchema },
    inviteCode: { type: String, unique: true, sparse: true, index: true },
    joinApprovalRequired: { type: Boolean, default: false },
    slowModeSeconds: { type: Number, default: 0 },
    pinnedAnnouncementId: { type: Schema.Types.ObjectId, ref: 'CommunityMessage' },
    searchable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

communitySchema.index({ university: 1, slug: 1 }, { unique: true });
communitySchema.index({ university: 1, memberCount: -1, activityScore: -1 });
communitySchema.index({ geoCampusRelation: '2dsphere' });

export const CommunityModel = model('Community', communitySchema);
export type CommunityDocument = mongoose.HydratedDocument<any>;