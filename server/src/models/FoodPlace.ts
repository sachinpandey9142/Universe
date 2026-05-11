import { Schema, model } from 'mongoose';

const pointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true },
  },
  { _id: false }
);

const foodPlaceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true, index: true },
    universityName: { type: String, trim: true },
    category: { type: String, required: true },
    priceRange: { type: String, default: '₹₹' },
    tasteRating: { type: Number, default: 0 },
    hygieneScore: { type: Number, default: 0 },
    crowdedness: { type: Number, default: 0 },
    distanceFromCampusKm: { type: Number, default: 0 },
    menuPreview: [{ type: String }],
    studentDiscount: { type: String, default: '' },
    lateNight: { type: Boolean, default: false },
    verifiedReview: { type: Boolean, default: false },
    media: [{ type: String }],
    location: { type: pointSchema },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
  },
  { timestamps: true }
);

foodPlaceSchema.index({ location: '2dsphere' });
foodPlaceSchema.index({ universityId: 1, distanceFromCampusKm: 1 });

export const FoodPlaceModel = model('FoodPlace', foodPlaceSchema);
