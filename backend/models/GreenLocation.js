import mongoose from 'mongoose';

const greenLocationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Location name is required'],
      trim: true,
      maxlength: 160
    },
    category: {
      type: String,
      required: true,
      enum: [
        'park',
        'forest',
        'garden',
        'protected_area',
        'green_space',
        'tree_plantation',
        'recycling',
        'waste_collection',
        'renewable_energy',
        'public_transport'
      ]
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ''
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
      trim: true,
      maxlength: 100,
      default: ''
    },
    address: {
      type: String,
      trim: true,
      maxlength: 250,
      default: ''
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
        validate: {
          validator: (coords) =>
            Array.isArray(coords) &&
            coords.length === 2 &&
            coords[0] >= -180 &&
            coords[0] <= 180 &&
            coords[1] >= -90 &&
            coords[1] <= 90,
          message: 'Coordinates must be [longitude, latitude] within valid bounds'
        }
      }
    },
    verificationStatus: {
      type: String,
      enum: ['verified', 'community_pending', 'rejected'],
      default: 'community_pending',
      index: true
    },
    sourceAttribution: {
      type: String,
      trim: true,
      maxlength: 200,
      default: 'Community Submission (Unverified)'
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    verifiedAt: {
      type: Date,
      default: null
    },
    isDemo: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

greenLocationSchema.index({ location: '2dsphere' });
greenLocationSchema.index({ country: 1, city: 1, category: 1 });
greenLocationSchema.index({ verificationStatus: 1, createdAt: -1 });

export const GreenLocation = mongoose.model('GreenLocation', greenLocationSchema);
