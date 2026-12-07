import mongoose from 'mongoose';

const scoreEventSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    actionType: {
      type: String,
      required: true,
      enum: ['goal_completed', 'challenge_completed', 'pledge_created', 'location_verified', 'drive_joined']
    },
    referenceId: {
      type: String,
      required: true
    },
    points: {
      type: Number,
      required: true,
      min: 1
    },
    country: {
      type: String,
      trim: true,
      default: ''
    },
    description: {
      type: String,
      trim: true,
      maxlength: 200
    }
  },
  { timestamps: true }
);

// Prevent duplicate rewards for the exact same user + actionType + referenceId
scoreEventSchema.index({ userId: 1, actionType: 1, referenceId: 1 }, { unique: true });
scoreEventSchema.index({ createdAt: -1, country: 1 });

export const ScoreEvent = mongoose.model('ScoreEvent', scoreEventSchema);
