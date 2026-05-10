import { Schema, model } from 'mongoose';

const reviewSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    placeId: { type: Schema.Types.ObjectId, refPath: 'placeType', required: true },
    placeType: { type: String, required: true, enum: ['Hostel', 'FoodPlace', 'Place'] },
    rating: { type: Number, required: true },
    caption: { type: String, required: true },
    verifiedStay: { type: Boolean, default: false },
    trustScoreDelta: { type: Number, default: 0 },
    receiptUrl: { type: String },
    gpsVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

reviewSchema.index({ placeId: 1, createdAt: -1 });

export const ReviewModel = model('Review', reviewSchema);
