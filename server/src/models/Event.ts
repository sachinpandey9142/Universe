import mongoose, { Document, Schema } from 'mongoose';

export interface IEvent extends Document {
  organizerId: mongoose.Types.ObjectId;
  universityId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  type: 'fest' | 'hackathon' | 'party' | 'workshop' | 'concert' | 'sports' | 'meetup' | 'other';
  coverImage?: string;
  startDate: Date;
  endDate?: Date;
  location: {
    type: 'Point';
    coordinates: [number, number];
  };
  locationName: string;
  isTicketed: boolean;
  ticketPrice?: number;
  attendees: mongoose.Types.ObjectId[];
  maxAttendees?: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    organizerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true },
    title: { type: String, required: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 2000 },
    type: {
      type: String,
      enum: ['fest', 'hackathon', 'party', 'workshop', 'concert', 'sports', 'meetup', 'other'],
      required: true,
    },
    coverImage: { type: String },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
    locationName: { type: String, required: true },
    isTicketed: { type: Boolean, default: false },
    ticketPrice: { type: Number },
    attendees: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    maxAttendees: { type: Number },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
  },
  { timestamps: true }
);

EventSchema.index({ location: '2dsphere' });
EventSchema.index({ universityId: 1, startDate: 1, status: 1 });

export const EventModel = mongoose.model<IEvent>('Event', EventSchema);
