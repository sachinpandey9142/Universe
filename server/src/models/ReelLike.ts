import { Schema, model } from 'mongoose';

const reelLikeSchema = new Schema(
  {
    reelId: { type: Schema.Types.ObjectId, ref: 'Reel', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

reelLikeSchema.index({ reelId: 1, userId: 1 }, { unique: true });

export const ReelLikeModel = model('ReelLike', reelLikeSchema);
