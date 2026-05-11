import { Schema, model } from 'mongoose';

const pointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true }, // [longitude, latitude]
  },
  { _id: false }
);

const userSchema = new Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    passwordHash: { type: String, required: true },

    // University reference (replaces universityCode)
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true },
    universityName: { type: String, trim: true }, // Denormalized for fast read
    universityShortName: { type: String, trim: true }, // e.g. "LPU"

    // Campus location stored as GeoJSON Point
    campusLocation: { type: pointSchema },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    country: { type: String, default: 'India', trim: true },

    avatarUrl: { type: String },
    role: { type: String, enum: ['student', 'moderator', 'admin'], default: 'student' },
    xp: { type: Number, default: 0 },
    credibilityScore: { type: Number, default: 0 },
    level: { type: String, default: 'Freshman' },
    badges: [{ type: String }],
    googleId: { type: String },
    verifiedEmail: { type: Boolean, default: false },
    verifiedPhone: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    bio: { type: String, default: '' },
    pushToken: { type: String },
  },
  { timestamps: true }
);

userSchema.index({ universityId: 1 });
userSchema.index({ campusLocation: '2dsphere' });

export const UserModel = model('User', userSchema);
