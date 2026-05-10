import { Schema, model } from 'mongoose';

const postSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true, index: true },
    type: { type: String, required: true, enum: ['Hostel Review', 'Food Review', 'Rental Recommendation', 'Event Post', 'Scam Alert', 'General Social Post'] },
    caption: { type: String, required: true },
    media: [{ type: String }],
    ratings: {
      overall: { type: Number, default: 0 },
      food: { type: Number, default: 0 },
      safety: { type: Number, default: 0 },
      hygiene: { type: Number, default: 0 },
    },
    distanceKm: { type: Number, default: 0 },
    priceLabel: { type: String, default: '' },
    hypeCount: { type: Number, default: 0 },
    likeCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    saveCount: { type: Number, default: 0 },
    tags: [{ type: String }],
    verifiedVisit: { type: Boolean, default: false },
    trustScore: { type: Number, default: 0 },
    location: {
      name: { type: String, default: '' },
      lat: { type: Number },
      lng: { type: Number },
    },
  },
  { timestamps: true }
);

postSchema.index({ universityId: 1, createdAt: -1 });
postSchema.index({ type: 1, createdAt: -1 });

export const PostModel = model('Post', postSchema);
