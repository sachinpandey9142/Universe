import { Schema, model } from 'mongoose';

const reelSaveSchema = new Schema(
  {
    reelId: { type: Schema.Types.ObjectId, ref: 'Reel', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

reelSaveSchema.index({ reelId: 1, userId: 1 }, { unique: true });

export const ReelSaveModel = model('ReelSave', reelSaveSchema);
