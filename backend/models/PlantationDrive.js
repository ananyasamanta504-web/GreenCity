import mongoose from 'mongoose';

const plantationDriveSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1200
    },
    organizer: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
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
    stateProvince: {
      type: String,
      trim: true,
      maxlength: 100,
      default: ''
    },
    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    coordinates: {
      lat: { type: Number, required: true, min: -90, max: 90 },
      lng: { type: Number, required: true, min: -180, max: 180 }
    },
    eventDate: {
      type: Date,
      required: true
    },
    targetTrees: {
      type: Number,
      min: 1,
      default: 100
    },
    treesPlanted: {
      type: Number,
      min: 0,
      default: 0
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming'
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    isDemo: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

plantationDriveSchema.index({ country: 1, status: 1, eventDate: 1 });

export const PlantationDrive = mongoose.model('PlantationDrive', plantationDriveSchema);
