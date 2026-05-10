import { Schema, model } from 'mongoose';

const reportSchema = new Schema(
  {
    reporterId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, required: true, enum: ['post', 'review', 'user', 'comment', 'place'] },
    targetId: { type: String, required: true },
    reason: { type: String, required: true },
    details: { type: String, default: '' },
    status: { type: String, enum: ['open', 'reviewing', 'resolved', 'dismissed'], default: 'open' },
  },
  { timestamps: true }
);

export const ReportModel = model('Report', reportSchema);
