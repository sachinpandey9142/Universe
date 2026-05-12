import { Schema, model } from 'mongoose';

const pointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true },
  },
  { _id: false }
);

const userActivitySchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', index: true },
    eventType: {
      type: String,
      enum: ['view_post', 'view_reel', 'like', 'comment', 'save', 'share', 'search', 'join_community', 'visit_location', 'open_app', 'follow_creator'],
      required: true,
      index: true,
    },
    entityType: { type: String, default: '' },
    entityId: { type: String, default: '' },
    category: { type: String, default: '' },
    watchTimeMs: { type: Number, default: 0 },
    dwellTimeMs: { type: Number, default: 0 },
    location: { type: pointSchema },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

userActivitySchema.index({ userId: 1, eventType: 1, createdAt: -1 });
userActivitySchema.index({ universityId: 1, createdAt: -1 });

export const UserActivityModel = model('UserActivity', userActivitySchema);
