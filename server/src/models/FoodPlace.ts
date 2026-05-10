import { Schema, model } from 'mongoose';

const foodPlaceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true, index: true },
    category: { type: String, required: true },
    priceRange: { type: String, default: '₹₹' },
    tasteRating: { type: Number, default: 0 },
    hygieneScore: { type: Number, default: 0 },
    crowdedness: { type: Number, default: 0 },
    distanceKm: { type: Number, default: 0 },
    menuPreview: [{ type: String }],
    studentDiscount: { type: String, default: '' },
    lateNight: { type: Boolean, default: false },
    media: [{ type: String }],
    mapLocation: {
      lat: { type: Number },
      lng: { type: Number },
    },
  },
  { timestamps: true }
);

foodPlaceSchema.index({ universityId: 1, distanceKm: 1 });

export const FoodPlaceModel = model('FoodPlace', foodPlaceSchema);
