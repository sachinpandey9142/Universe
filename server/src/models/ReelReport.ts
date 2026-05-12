import { Schema, model } from 'mongoose';

const reelReportSchema = new Schema(
  {
    reelId: { type: Schema.Types.ObjectId, ref: 'Reel', required: true, index: true },
    reporterId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reason: { type: String, required: true, maxlength: 500 },
    category: {
      type: String,
      enum: ['spam', 'nsfw', 'abuse', 'misinformation', 'harassment', 'copyright', 'other'],
      default: 'other',
      index: true,
    },
    status: { type: String, enum: ['open', 'reviewing', 'resolved', 'dismissed'], default: 'open', index: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

reelReportSchema.index({ status: 1, createdAt: -1 });

export const ReelReportModel = model('ReelReport', reelReportSchema);
