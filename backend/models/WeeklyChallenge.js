import mongoose from 'mongoose';

const weeklyChallengeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 800
    },
    category: {
      type: String,
      required: true,
      enum: [
        'plant_trees',
        'save_electricity',
        'reduce_plastic',
        'public_transport',
        'save_water',
        'recycle_waste',
        'protect_biodiversity',
        'reduce_consumption'
      ]
    },
    pointsReward: {
      type: Number,
      required: true,
      min: 5,
      max: 500,
      default: 40
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    completions: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        completedAt: { type: Date, default: Date.now },
        note: { type: String, maxlength: 240, default: '' }
      }
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  { timestamps: true }
);

weeklyChallengeSchema.index({ isActive: 1, endDate: -1 });

export const WeeklyChallenge = mongoose.model('WeeklyChallenge', weeklyChallengeSchema);
