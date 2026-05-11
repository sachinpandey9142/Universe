import mongoose, { Document, Schema } from 'mongoose';

export interface IStory extends Document {
  authorId: mongoose.Types.ObjectId;
  universityId: mongoose.Types.ObjectId;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption?: string;
  type: 'moment' | 'alert' | 'event' | 'meme' | 'food';
  views: mongoose.Types.ObjectId[];
  reactions: Array<{
    userId: mongoose.Types.ObjectId;
    emoji: string;
  }>;
  createdAt: Date;
  expiresAt: Date;
}

const StorySchema = new Schema<IStory>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    universityId: { type: Schema.Types.ObjectId, ref: 'University', required: true },
    mediaUrl: { type: String, required: true },
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    caption: { type: String, maxlength: 100 },
    type: { type: String, enum: ['moment', 'alert', 'event', 'meme', 'food'], default: 'moment' },
    views: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    reactions: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        emoji: { type: String, required: true },
      },
    ],
    createdAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

// TTL index to automatically delete stories after 24 hours
StorySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Indexes for fast fetching by university and author
StorySchema.index({ universityId: 1, createdAt: -1 });
StorySchema.index({ authorId: 1, createdAt: -1 });

export const StoryModel = mongoose.model<IStory>('Story', StorySchema);
