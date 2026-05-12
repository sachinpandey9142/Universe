import mongoose, { Schema, model } from 'mongoose';

const pointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true },
  },
  { _id: false }
);

const reelSchema = new Schema(
  {
    creatorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true, index: true },
    universityName: { type: String, trim: true },
    location: { type: pointSchema },
    locationName: { type: String, trim: true },
    caption: { type: String, maxlength: 2200, default: '' },
    hashtags: [{ type: String, trim: true, lowercase: true }],
    videoUrl: { type: String, required: true },
    thumbnail: { type: String, default: '' },
    music: {
      title: { type: String, default: '' },
      artist: { type: String, default: '' },
      url: { type: String, default: '' },
    },
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    saves: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    watchTimeMs: { type: Number, default: 0 },
    completionRate: { type: Number, default: 0 },
    engagementScore: { type: Number, default: 0, index: true },
    interests: [{ type: String, trim: true, lowercase: true }],
    type: {
      type: String,
      enum: ['hostel-tour', 'food-review', 'campus-meme', 'event-clip', 'nightlife', 'study-tip', 'roommate-story', 'hackathon', 'daily-life'],
      default: 'daily-life',
      index: true,
    },
    status: { type: String, enum: ['published', 'processing', 'hidden', 'flagged', 'removed'], default: 'published' },
    isPublic: { type: Boolean, default: true },
    allowComments: { type: Boolean, default: true },
    allowSharing: { type: Boolean, default: true },
    moderationScore: { type: Number, default: 0 },
    creatorRankSnapshot: { type: String, default: '' },
    tags: [{ type: String, trim: true, lowercase: true }],
  },
  { timestamps: true }
);

reelSchema.index({ universityId: 1, createdAt: -1 });
reelSchema.index({ universityId: 1, engagementScore: -1, createdAt: -1 });
reelSchema.index({ location: '2dsphere' });

export const ReelModel = model('Reel', reelSchema);
export type ReelDocument = mongoose.HydratedDocument<any>;
