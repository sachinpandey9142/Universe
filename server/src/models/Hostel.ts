import { Schema, model } from 'mongoose';

const pointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true },
  },
  { _id: false }
);

const hostelSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true, index: true },
    universityName: { type: String, trim: true },
    rentMonthly: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    amenities: [{ type: String }],
    distanceFromCampusKm: { type: Number, default: 0 },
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
    location: { type: pointSchema },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
  },
  { timestamps: true }
);

hostelSchema.index({ location: '2dsphere' });
hostelSchema.index({ universityId: 1, rentMonthly: 1, distanceFromCampusKm: 1 });

export const HostelModel = model('Hostel', hostelSchema);
