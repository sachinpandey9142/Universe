import mongoose, { Document, Schema } from 'mongoose';

export interface IMarketplaceItem extends Document {
  sellerId: mongoose.Types.ObjectId;
  universityId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  price: number;
  currency: string;
  category: 'books' | 'electronics' | 'furniture' | 'vehicles' | 'hostel' | 'other';
  images: string[];
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  isNegotiable: boolean;
  status: 'active' | 'sold' | 'hidden';
  location: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  locationName?: string;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

const MarketplaceSchema = new Schema<IMarketplaceItem>(
  {
    sellerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true },
    title: { type: String, required: true, maxlength: 100 },
    description: { type: String, required: true, maxlength: 1000 },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    category: {
      type: String,
      enum: ['books', 'electronics', 'furniture', 'vehicles', 'hostel', 'other'],
      required: true,
    },
    images: [{ type: String }],
    condition: {
      type: String,
      enum: ['new', 'like-new', 'good', 'fair', 'poor'],
      required: true,
    },
    isNegotiable: { type: Boolean, default: false },
    status: { type: String, enum: ['active', 'sold', 'hidden'], default: 'active' },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    locationName: { type: String },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

MarketplaceSchema.index({ location: '2dsphere' });
MarketplaceSchema.index({ universityId: 1, status: 1 });
MarketplaceSchema.index({ category: 1, status: 1 });

export const MarketplaceModel = mongoose.model<IMarketplaceItem>('Marketplace', MarketplaceSchema);
