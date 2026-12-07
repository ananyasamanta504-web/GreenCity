import mongoose from 'mongoose';

const pledgeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    publicDisplayName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60
    },
    category: {
      type: String,
      required: true,
      enum: [
        'reduce_plastic',
        'save_electricity',
        'save_water',
        'protect_forests',
        'reduce_carbon',
        'sustainable_transport',
        'protect_biodiversity',
        'promote_recycling'
      ]
    },
    statement: {
      type: String,
      required: [true, 'Pledge statement is required'],
      trim: true,
      minlength: [8, 'Pledge must be at least 8 characters'],
      maxlength: [280, 'Pledge cannot exceed 280 characters']
    },
    country: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    countryCode: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 3,
      default: ''
    },
    city: {
      type: String,
      trim: true,
      maxlength: 100,
      default: ''
    },
    status: {
      type: String,
      enum: ['active', 'hidden'],
      default: 'active'
    },
    pointsAwarded: {
      type: Number,
      default: 0
    },
    isDemo: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

pledgeSchema.index({ status: 1, createdAt: -1 });
pledgeSchema.index({ country: 1, category: 1 });

export const Pledge = mongoose.model('Pledge', pledgeSchema);
