import { Schema, model } from 'mongoose';

const creatorFollowSchema = new Schema(
  {
    followerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    creatorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

creatorFollowSchema.index({ followerId: 1, creatorId: 1 }, { unique: true });

export const CreatorFollowModel = model('CreatorFollow', creatorFollowSchema);
