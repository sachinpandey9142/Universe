import { Schema, model } from 'mongoose';

const reelViewSchema = new Schema(
  {
    reelId: { type: Schema.Types.ObjectId, ref: 'Reel', required: true, index: true },
    viewerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', index: true },
    watchedMs: { type: Number, default: 0 },
    completed: { type: Boolean, default: false },
    deviceId: { type: String, default: '' },
    source: { type: String, default: 'feed' },
  },
  { timestamps: true }
);

reelViewSchema.index({ reelId: 1, viewerId: 1, createdAt: -1 });
reelViewSchema.index({ universityId: 1, createdAt: -1 });

export const ReelViewModel = model('ReelView', reelViewSchema);
