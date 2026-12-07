import mongoose from 'mongoose';

const greenGoalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
      maxlength: 140
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ''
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
    targetValue: {
      type: Number,
      required: true,
      min: 1,
      max: 100000
    },
    currentValue: {
      type: Number,
      default: 0,
      min: 0
    },
    unit: {
      type: String,
      trim: true,
      maxlength: 40,
      default: 'actions'
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'one_time'],
      default: 'weekly'
    },
    status: {
      type: String,
      enum: ['active', 'completed'],
      default: 'active'
    },
    pointsAwarded: {
      type: Number,
      default: 0
    },
    completedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

greenGoalSchema.index({ userId: 1, status: 1, createdAt: -1 });

export const GreenGoal = mongoose.model('GreenGoal', greenGoalSchema);
