import { Schema, model } from 'mongoose';

const universitySchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, trim: true },
    color: { type: String, default: '#4F46E5' },
    geoFenceRadiusMeters: { type: Number, default: 3500 },
    campusCenter: {
      lat: { type: Number },
      lng: { type: Number },
    },
  },
  { timestamps: true }
);

export const UniversityModel = model('University', universitySchema);
