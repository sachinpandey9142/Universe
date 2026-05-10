import { Schema, model } from 'mongoose';

const userSchema = new Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    passwordHash: { type: String, required: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true },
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
  },
  { timestamps: true }
);

userSchema.index({ email: 1, universityId: 1 });

export const UserModel = model('User', userSchema);
