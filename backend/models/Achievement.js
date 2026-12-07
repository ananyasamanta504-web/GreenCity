import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    icon: {
      type: String,
      default: 'award'
    },
    category: {
      type: String,
      enum: ['milestone', 'planner', 'community', 'climate', 'mapping'],
      default: 'milestone'
    },
    criteriaType: {
      type: String,
      enum: ['score_threshold', 'goals_completed', 'pledges_made', 'locations_suggested', 'challenges_completed'],
      required: true
    },
    criteriaValue: {
      type: Number,
      required: true,
      min: 1
    }
  },
  { timestamps: true }
);

export const Achievement = mongoose.model('Achievement', achievementSchema);
