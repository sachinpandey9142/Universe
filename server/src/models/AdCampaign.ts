import mongoose, { Document, Schema } from 'mongoose';

export interface IAdCampaign extends Document {
  advertiserId: mongoose.Types.ObjectId;
  universityIds: mongoose.Types.ObjectId[];
  title: string;
  description: string;
  mediaUrl: string;
  targetUrl: string;
  type: 'hostel' | 'food' | 'event' | 'marketplace' | 'general';
  status: 'active' | 'paused' | 'completed' | 'rejected';
  budget: number;
  spent: number;
  views: number;
  clicks: number;
  startDate: Date;
  endDate: Date;
}

const AdCampaignSchema = new Schema<IAdCampaign>(
  {
    advertiserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    universityIds: [{ type: Schema.Types.ObjectId, ref: 'University' }],
    title: { type: String, required: true },
    description: { type: String, required: true },
    mediaUrl: { type: String, required: true },
    targetUrl: { type: String, required: true },
    type: {
      type: String,
      enum: ['hostel', 'food', 'event', 'marketplace', 'general'],
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'completed', 'rejected'],
      default: 'active',
    },
    budget: { type: Number, required: true },
    spent: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
  },
  { timestamps: true }
);

AdCampaignSchema.index({ universityIds: 1, status: 1 });

export const AdCampaignModel = mongoose.model<IAdCampaign>('AdCampaign', AdCampaignSchema);
