import { Schema, model } from 'mongoose';

const reelShareSchema = new Schema(
  {
    reelId: { type: Schema.Types.ObjectId, ref: 'Reel', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    platform: { type: String, default: 'in-app' },
    target: { type: String, default: '' },
  },
  { timestamps: true }
);

reelShareSchema.index({ reelId: 1, createdAt: -1 });

export const ReelShareModel = model('ReelShare', reelShareSchema);
