import { Schema, model } from 'mongoose';

// GeoJSON Point sub-schema
const pointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true }, // [longitude, latitude]
  },
  { _id: false }
);

const universitySchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    shortName: { type: String, trim: true }, // e.g. "LPU", "VIT"
    address: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, trim: true },
    country: { type: String, default: 'India', trim: true },
    location: { type: pointSchema, required: true }, // GeoJSON Point
    color: { type: String, default: '#4F46E5' },
    geoFenceRadiusMeters: { type: Number, default: 3500 },
    studentCount: { type: Number, default: 0 },
    verified: { type: Boolean, default: false },
    nominatimPlaceId: { type: Number }, // OpenStreetMap place ID for deduplication
  },
  { timestamps: true }
);

// 2dsphere index enables all MongoDB geospatial queries: $near, $geoWithin, $geoNear
universitySchema.index({ location: '2dsphere' });
universitySchema.index({ name: 'text', shortName: 'text', city: 'text' });
universitySchema.index({ city: 1, country: 1 });

export const UniversityModel = model('University', universitySchema);
