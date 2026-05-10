import { Schema, model } from 'mongoose';

const hostelSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true, index: true },
    rentMonthly: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    amenities: [{ type: String }],
    distanceKm: { type: Number, default: 0 },
    wifiQuality: { type: Number, default: 0 },
    foodQuality: { type: Number, default: 0 },
    safetyScore: { type: Number, default: 0 },
    genderType: { type: String, enum: ['boys', 'girls', 'co-ed'], default: 'co-ed' },
    acAvailable: { type: Boolean, default: false },
    foodIncluded: { type: Boolean, default: false },
    verifiedStay: { type: Boolean, default: false },
    media: [{ type: String }],
    contact: {
      phone: { type: String },
      whatsapp: { type: String },
    },
    mapLocation: {
      lat: { type: Number },
      lng: { type: Number },
    },
  },
  { timestamps: true }
);

hostelSchema.index({ universityId: 1, rentMonthly: 1, distanceKm: 1 });

export const HostelModel = model('Hostel', hostelSchema);
