import { Schema, model } from 'mongoose';

const xpTransactionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reason: { type: String, required: true },
    amount: { type: Number, required: true },
    sourceType: { type: String, enum: ['listing', 'review', 'verification', 'comment', 'badge'], required: true },
    relatedEntityId: { type: String },
  },
  { timestamps: true }
);

export const XpTransactionModel = model('XpTransaction', xpTransactionSchema);
