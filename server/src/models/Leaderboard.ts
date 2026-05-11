import mongoose, { Document, Schema } from 'mongoose';

export interface ILeaderboard extends Document {
  universityId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  xp: number;
  rank: number;
  month: string; // e.g., '2026-05'
  createdAt: Date;
  updatedAt: Date;
}

const LeaderboardSchema = new Schema<ILeaderboard>(
  {
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    xp: { type: Number, default: 0 },
    rank: { type: Number, default: 0 },
    month: { type: String, required: true },
  },
  { timestamps: true }
);

LeaderboardSchema.index({ universityId: 1, month: 1, xp: -1 });

export const LeaderboardModel = mongoose.model<ILeaderboard>('Leaderboard', LeaderboardSchema);
