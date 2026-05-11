import { Schema, model } from 'mongoose';

const pointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true }, // [longitude, latitude]
  },
  { _id: false }
);

const postSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true, index: true },
    universityName: { type: String, trim: true }, // Denormalized

    type: {
      type: String,
      required: true,
      enum: ['Hostel Review', 'Food Review', 'Rental Recommendation', 'Event Post', 'Scam Alert', 'General Social Post'],
    },
    caption: { type: String, required: true },
    media: [{ type: String }],

    // Ratings breakdown
    ratings: {
      overall: { type: Number, default: 0 },
      food: { type: Number, default: 0 },
      safety: { type: Number, default: 0 },
      hygiene: { type: Number, default: 0 },
    },

    priceLabel: { type: String, default: '' },
    tags: [{ type: String }],

    // Engagement
    hypeCount: { type: Number, default: 0 },
    likeCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    saveCount: { type: Number, default: 0 },

    // Trust signals
    verifiedVisit: { type: Boolean, default: false },
    trustScore: { type: Number, default: 0 },
    credibilityScore: { type: Number, default: 0 },

    // GeoJSON location of the reviewed place/event
    location: { type: pointSchema },

    // Human-readable location metadata
    locationName: { type: String, trim: true }, // e.g. "Skyline Hostel"
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    country: { type: String, default: 'India', trim: true },
    nearbyUniversity: { type: String, trim: true }, // Nearest university name

    // Distance from university campus center (set at write time)
    distanceFromCampusKm: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Geospatial index for $geoNear aggregation
postSchema.index({ location: '2dsphere' });
// Compound indexes for efficient feed queries
postSchema.index({ universityId: 1, createdAt: -1 });
postSchema.index({ type: 1, createdAt: -1 });
postSchema.index({ universityId: 1, hypeCount: -1, createdAt: -1 });
postSchema.index({ trustScore: -1, createdAt: -1 });

export const PostModel = model('Post', postSchema);
