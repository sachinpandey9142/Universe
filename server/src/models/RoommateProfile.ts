import mongoose, { Document, Schema } from 'mongoose';

export interface IRoommateProfile extends Document {
  userId: mongoose.Types.ObjectId;
  universityId: mongoose.Types.ObjectId;
  budgetMin: number;
  budgetMax: number;
  sleepSchedule: 'early-bird' | 'night-owl' | 'flexible';
  cleanliness: 'neat-freak' | 'moderate' | 'messy';
  smoking: 'non-smoker' | 'smoker' | 'outside-only';
  drinking: 'non-drinker' | 'socially' | 'regularly';
  diet: 'veg' | 'non-veg' | 'vegan' | 'any';
  lookingFor: 'roommate' | 'room' | 'both';
  personalityTags: string[];
  bio: string;
  isActive: boolean;
  matches: mongoose.Types.ObjectId[];
  swipesRight: mongoose.Types.ObjectId[];
  swipesLeft: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const RoommateProfileSchema = new Schema<IRoommateProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true },
    budgetMin: { type: Number, required: true },
    budgetMax: { type: Number, required: true },
    sleepSchedule: { type: String, enum: ['early-bird', 'night-owl', 'flexible'], required: true },
    cleanliness: { type: String, enum: ['neat-freak', 'moderate', 'messy'], required: true },
    smoking: { type: String, enum: ['non-smoker', 'smoker', 'outside-only'], required: true },
    drinking: { type: String, enum: ['non-drinker', 'socially', 'regularly'], required: true },
    diet: { type: String, enum: ['veg', 'non-veg', 'vegan', 'any'], required: true },
    lookingFor: { type: String, enum: ['roommate', 'room', 'both'], required: true },
    personalityTags: [{ type: String }],
    bio: { type: String, maxlength: 500 },
    isActive: { type: Boolean, default: true },
    matches: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    swipesRight: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    swipesLeft: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

RoommateProfileSchema.index({ universityId: 1, isActive: 1 });

export const RoommateProfileModel = mongoose.model<IRoommateProfile>('RoommateProfile', RoommateProfileSchema);
