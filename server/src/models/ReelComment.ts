import { Schema, model } from 'mongoose';

const reelCommentSchema = new Schema(
  {
    reelId: { type: Schema.Types.ObjectId, ref: 'Reel', required: true, index: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    body: { type: String, required: true, maxlength: 500 },
    parentId: { type: Schema.Types.ObjectId, ref: 'ReelComment' },
    likeCount: { type: Number, default: 0 },
    pinned: { type: Boolean, default: false },
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true }
);

reelCommentSchema.index({ reelId: 1, createdAt: -1 });

export const ReelCommentModel = model('ReelComment', reelCommentSchema);
